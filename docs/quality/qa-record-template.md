---
status: canonical
verified: 2026-12-28
owner: qa-engineer
scope: [tools/qa]
summary:
  Template of a version's QA record (docs/sessions/vX.Y.Z-qa.md) — tool-written gate and e2e
  sections, the manual tests with their results, and the sign-off that qa:check reads
---

# vX.Y.Z QA

The quality-assurance record for vX.Y.Z: what was run against the code that ships, and what a person
checked by hand. Every release branch carries one (`docs/process/release-manager.md`, "The QA
record"). It is started when the scope opens, filled in while testing, and complete before the
release → main PR, which links it. `pnpm qa:check` reads it; the `release-qa` hook and commit status
hold the merges to it.

Sections fenced by `<!-- …:start -->` / `<!-- …:end -->` are written by `pnpm qa:release` and
replaced on each run; everything else is written by hand and left alone.

**Results** in the manual tables (last column): **pass**, **fail #PR** (the bug and the PR that
fixes it), **known** (a failure already on record, not caused by this version), **n/a** (does not
apply to this version, say why in the row), **—** (not run yet: blocks the release → main merge).

**Waivers.** A tool section that is not PASS ships only when waived by name, one line each, outside
the fenced sections:
`<!-- qa:waive {"section":"e2e","reason":"<why it is safe to ship>","by":"<who decided>"} -->`

## 1. Automated checks

Run `pnpm qa:release` on a clean checkout of the release head, after its last code change (a booted
iOS Simulator for the e2e step; set `PAYLOAD_TEST_DATABASE_URL` to a throwaway Postgres for the
admin tests, as CI does). A docs-only commit after the run keeps it valid; any other change needs a
re-run.

<!-- gate:start -->
<!-- gate:end -->

<!-- e2e:start -->
<!-- e2e:end -->

## 2. Manual tests

What the automated checks cannot prove. One row per check; English and Polish are separate rows.

### 2.1 This version's changes

One row per user-visible change of the version (its PRs are in the scope → release PR body).

| Test                                  | Where (device, language) | Result |
| ------------------------------------- | ------------------------ | ------ |
| _Replace with this version's changes_ | iOS Simulator, en        | —      |

### 2.2 Field test on a real iPhone

`docs/quality/smoke-test.md`, the mandatory sections, on the release build.

| Test                                                                                                                              | Where            | Result |
| --------------------------------------------------------------------------------------------------------------------------------- | ---------------- | ------ |
| §2 Screen-off walk: route continuous, distance within 10 %                                                                        | iPhone, outdoors | —      |
| §3 Kill mid-run: the recording is recovered                                                                                       | iPhone, outdoors | —      |
| §6 Sign-out refused while recording                                                                                               | iPhone           | —      |
| Account password set with the field hidden (Strong Password autofill): every character arrives, sign-in with it works (CP-12 gap) | iPhone           | —      |

### 2.3 The journey in both languages

| Test                                                                     | Where             | Result |
| ------------------------------------------------------------------------ | ----------------- | ------ |
| Demo account: Dashboard, History, activity detail, Turf map, Stats, Me   | iOS Simulator, en | —      |
| The same screens in Polish: copy and plurals read right, nothing clipped | iOS Simulator, pl | —      |
| OTA or reinstall over the previous version keeps every activity and turf | iPhone            | —      |

## 3. Sign-off

- [ ] `pnpm qa:release` run on the release head after its last code change; both sections PASS or
      waived by name above
- [ ] Every manual row has a result; every fail names a merged PR
- [ ] `pnpm qa:check -- --pr <release → main PR> --post-status` passes, and the `release-qa` status
      shows on the PR
- [ ] Release → main PR links this record
