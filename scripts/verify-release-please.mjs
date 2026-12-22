import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const mode = process.argv[2];
const read = (p) => readFileSync(p, 'utf8');
const json = (p) => JSON.parse(read(p));
const git = (args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const fail = (m) => { console.error(`FAIL: ${m}`); process.exit(1); };
const check = (cond, m) => { if (!cond) fail(m); };
const pass = () => console.log('release-please config verification passed');

function lastTagVersion() {
  const tag = git(['describe', '--tags', '--abbrev=0']);
  check(/^v\d+\.\d+\.\d+$/.test(tag), `last tag not v-semver: ${tag}`);
  return tag.slice(1);
}

function configAndManifest() {
  const cfg = json('release-please-config.json');
  const man = json('.release-please-manifest.json');
  check(cfg['release-type'] === 'node', 'top-level release-type must be node');
  const pkg = cfg.packages?.['.'];
  check(pkg?.['release-type'] === 'node', "packages['.'].release-type must be node");
  check(pkg['changelog-path'] === 'CHANGELOG.md', 'changelog-path must be CHANGELOG.md');
  // release.yaml triggers on v*.*.* tags; ce-transcript uses no-v, greenlight must keep v.
  check(pkg['include-v-in-tag'] === true, 'include-v-in-tag must be true');
  check(pkg['include-v-in-release-name'] === true, 'include-v-in-release-name must be true');
  // Existing tags are bare v1.3.5; component prefix (greenlight-v*) would miss the last release and backfill history.
  check(pkg['include-component-in-tag'] === false, 'include-component-in-tag must be false');
  const sections = pkg['changelog-sections'] ?? [];
  for (const t of ['feat', 'fix']) check(sections.some((s) => s.type === t), `missing ${t} changelog section`);
  // Renovate commits are chore(deps); hiding chore would blank the deps release notes.
  const chore = sections.find((s) => s.type === 'chore');
  check(chore && !chore.hidden, 'chore section must be visible');
  const seed = lastTagVersion();
  check(man['.'] === seed, `manifest ${man['.']} != last tag ${seed}`);
  return { man, seed };
}

if (mode === 'config') {
  configAndManifest();
  pass();
} else if (mode === 'versions') {
  const { seed } = configAndManifest();
  check(json('package.json').version === seed, 'package.json version != manifest seed');
  const lock = json('package-lock.json');
  check(lock.version === seed, 'package-lock.json version != manifest seed');
  check(lock.packages?.['']?.version === seed, 'package-lock root package version != manifest seed');
  pass();
} else if (mode === 'workflow') {
  const wf = read('.github/workflows/release-please.yml');
  check(/on:\s*\n\s*push:\s*\n\s*branches:\s*\[main\]/.test(wf), 'workflow must run on push to main');
  check(/permissions:\s*\n\s*contents:\s*write/.test(wf), 'workflow needs contents: write');
  check(/pull-requests:\s*write/.test(wf), 'workflow needs pull-requests: write');
  check(wf.includes('googleapis/release-please-action@27f1e904f8f8f51ba798e71484ab92895a74d0dc # v5.0.4'),
    'release-please-action must be pinned by digest');
  check(!wf.includes('secrets.PAT'), 'workflow must use default GITHUB_TOKEN (no PAT configured here)');
  pass();
} else if (mode === 'release-yaml') {
  const wf = read('.github/workflows/release.yaml');
  check(/tags:\s*\n\s*-\s*["']v\*\.\\?\*\.\\?\*["']/.test(wf) || wf.includes('"v*.*.*"'), 'release.yaml must trigger on v*.*.* tags');
  check(wf.includes('docker/build-push-action@'), 'release.yaml must still build/push images');
  check(/^  REGISTRY: ghcr\.io$/m.test(wf), 'release.yaml must still publish to ghcr.io');
  check(!wf.includes('softprops/action-gh-release'), 'release.yaml must not create a duplicate GitHub Release');
  check(!wf.includes('generate_release_notes'), 'release-please owns release notes now');
  pass();
} else if (mode === 'history') {
  const { seed } = configAndManifest();
  const subjects = git(['log', `--format=%s`, `v${seed}..HEAD`]).split('\n').filter(Boolean);
  check(subjects.length >= 1, 'no commits since last tag');
  const deps = subjects.filter((s) => s.startsWith('chore(deps):')).length;
  check(deps >= 80, `expected >=80 chore(deps) commits since v${seed}, got ${deps}`);
  const hasFeat = subjects.some((s) => /^(feat|feature)(\(.*\))?!?:/.test(s));
  const hasBreaking = subjects.some((s) => /!?:/.test(s) && s.includes('!')) || subjects.some((s) => /^.*BREAKING CHANGE:/m.test(s));
  // Default release-please strategy: no breaking/feat -> patch, regardless of other types.
  const [maj, min, pat] = seed.split('.').map(Number);
  const next = hasFeat ? `${maj}.${min + 1}.0` : `${maj}.${min}.${pat + 1}`;
  check(!hasBreaking && !hasFeat, `expected deps-only history, breaking=${hasBreaking} feat=${hasFeat}`);
  check(next === '1.3.6', `computed next version ${next} != 1.3.6`);
  pass();
} else {
  fail(`unknown mode: ${mode}`);
}
