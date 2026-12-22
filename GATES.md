# Gates: release-please for greenlight

OWNS: release-please-config.json, .release-please-manifest.json, .github/workflows/release-please.yml, .github/workflows/release.yaml, package.json, package-lock.json, scripts/verify-release-please.mjs, GATES.md

Scope: Add release-please (v-prefixed tags, node type) seeded at the last tag so its first run covers the deps commits since v1.3.5 and opens a 1.3.6 release PR; release-please owns GitHub Release creation.

- [x] G1: release-please config and manifest are valid and seeded at last tag
  CHECK: node scripts/verify-release-please.mjs config
  EXPECT: release-please config verification passed
  EVIDENCE: automatic-evidence=v1; definition-sha256=dba2831f7cf14586c7eee87979e75d1913756a61c7bee4903eb2852552f7223f; exit=0; EXPECT=matched; output-sha256=0536e6362d83eb8dfea1febebde10b9514074fec83e16e6c5e1938fc2ca4bb18; output-bytes=42; shell=/bin/sh; cwd=/workspace/worktrees/3628hvt2/normal-hippo; path=d6393a18f135/5 entries

- [x] G2: package.json and lockfile versions match the manifest seed, not stale 1.0.0
  CHECK: node scripts/verify-release-please.mjs versions
  EXPECT: release-please config verification passed
  EVIDENCE: automatic-evidence=v1; definition-sha256=be6ec8a3af6cfb8ca0347ca5f81b2c1d6a09a9886b080fedbc724f8e7dc4a12e; exit=0; EXPECT=matched; output-sha256=0536e6362d83eb8dfea1febebde10b9514074fec83e16e6c5e1938fc2ca4bb18; output-bytes=42; shell=/bin/sh; cwd=/workspace/worktrees/3628hvt2/normal-hippo; path=d6393a18f135/5 entries

- [x] G3: workflow runs on push to main with contents and pull-requests write, pinned action
  CHECK: node scripts/verify-release-please.mjs workflow
  EXPECT: release-please config verification passed
  EVIDENCE: automatic-evidence=v1; definition-sha256=96b56ba02f19d4d550353bdd3174814c3e308bd867b2710ede9efca21d80bc8a; exit=0; EXPECT=matched; output-sha256=0536e6362d83eb8dfea1febebde10b9514074fec83e16e6c5e1938fc2ca4bb18; output-bytes=42; shell=/bin/sh; cwd=/workspace/worktrees/3628hvt2/normal-hippo; path=d6393a18f135/5 entries

- [x] G4: tag-triggered image build remains, duplicate GitHub Release creation removed
  CHECK: node scripts/verify-release-please.mjs release-yaml
  EXPECT: release-please config verification passed
  EVIDENCE: automatic-evidence=v1; definition-sha256=a6644f50da15de352ae1e66924ee9d4c2ed61681ff9947470431f7c276b37683; exit=0; EXPECT=matched; output-sha256=0536e6362d83eb8dfea1febebde10b9514074fec83e16e6c5e1938fc2ca4bb18; output-bytes=42; shell=/bin/sh; cwd=/workspace/worktrees/3628hvt2/normal-hippo; path=d6393a18f135/5 entries

- [x] G5: commits since last tag are deps-only history that computes a patch bump to 1.3.6
  CHECK: node scripts/verify-release-please.mjs history
  EXPECT: release-please config verification passed
  EVIDENCE: automatic-evidence=v1; definition-sha256=2d823b5ba39654ea274d40fa924bcb373a79a04888052b20e0eb9864bc18f693; exit=0; EXPECT=matched; output-sha256=0536e6362d83eb8dfea1febebde10b9514074fec83e16e6c5e1938fc2ca4bb18; output-bytes=42; shell=/bin/sh; cwd=/workspace/worktrees/3628hvt2/normal-hippo; path=d6393a18f135/5 entries

- [ ] G6: release-please on a fork of main opens a release PR proposing 1.3.6 with deps changelog
  EVIDENCE: Fork run computed 1.3.5->1.3.6 and generated release branch commit fad1b2c (CHANGELOG v1.3.5...v1.3.6, 85 entries: 83 chore(deps)+2 chore); PR creation only blocked by fork repo setting "Allow GitHub Actions to create pull requests" (web-UI only, API PATCH ignored, re-run failed same way). Owner must enable it on upstream before first push.
