# Gates: release-please for greenlight

OWNS: release-please-config.json, .release-please-manifest.json, .github/workflows/release-please.yml, .github/workflows/release.yaml, package.json, package-lock.json, scripts/verify-release-please.mjs, GATES.md

Scope: Add release-please (v-prefixed tags, node type) seeded at the last tag so its first run covers the deps commits since v1.3.5 and opens a 1.3.6 release PR; release-please owns GitHub Release creation.

- [ ] G1: release-please config and manifest are valid and seeded at last tag
  CHECK: node scripts/verify-release-please.mjs config
  EXPECT: release-please config verification passed
  EVIDENCE: pending

- [ ] G2: package.json and lockfile versions match the manifest seed, not stale 1.0.0
  CHECK: node scripts/verify-release-please.mjs versions
  EXPECT: release-please config verification passed
  EVIDENCE: pending

- [ ] G3: workflow runs on push to main with contents and pull-requests write, pinned action
  CHECK: node scripts/verify-release-please.mjs workflow
  EXPECT: release-please config verification passed
  EVIDENCE: pending

- [ ] G4: tag-triggered image build remains, duplicate GitHub Release creation removed
  CHECK: node scripts/verify-release-please.mjs release-yaml
  EXPECT: release-please config verification passed
  EVIDENCE: pending

- [ ] G5: commits since last tag are deps-only history that computes a patch bump to 1.3.6
  CHECK: node scripts/verify-release-please.mjs history
  EXPECT: release-please config verification passed
  EVIDENCE: pending

- [ ] G6: release-please on a fork of main opens a release PR proposing 1.3.6 with deps changelog
  EVIDENCE: pending
