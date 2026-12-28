---
status: canonical
verified: 2026-11-12
owner: founder
scope: [.github/workflows, .husky, .versionrc.json, commitlint.config.mjs, tools/release, tools/qa]
summary:
  Branch flow feat → scope → release → main, small changes straight to scope, PR titles, the QA
  record (local release QA), Conventional Commits, changelog, OTA vs native
---

# Branching, release & changelog policy

Adapted from empatalk's `docs/process/release-manager.md`. Repository:
`interdisciplinary-xyz/city-turfer`.

## Flow

```
feat/<domain>  ─PR→  scope/vX.Y.Z  ─PR→  release/vX.Y.Z  ─PR→  main  ─(release.yml)→  tag vX.Y.Z + CHANGELOG
```

- `feat/<domain>`, `fix/<slug>`, `chore/<slug>`, `test/<slug>`
  - Purpose: One domain / change. **Cut from and PR into the current `scope/vX.Y.Z`.**
  - Validation: Local: `pnpm run ci:quality`; recording changes also a simulator replay
- `scope/vX.Y.Z`
  - Purpose: Integration branch for the milestone version; target of all feature branches.
  - Validation: local only: `pnpm run ci:quality` before every PR and every small change committed
    straight to scope (the pre-push hook re-runs types, arch and unit tests), plus
    `pnpm run test:e2e`; before the scope → release merge, "update all docs" (the `docs-engineer`
    agent: PR bodies, session log, CHANGELOG preview, stale docs)
- `release/vX.Y.Z`
  - Purpose: Stabilisation: local release QA (gate and e2e), real-device field test, OTA to testers.
  - Validation: the QA record (`pnpm qa:release`, `pnpm qa:check`); "update all docs" again before
    the founder merges to `main`
- `main`
  - Purpose: Validated, releasable code only.
  - Validation: a complete QA record (`pnpm qa:check`); the release workflow tags it

## Hard rules

1. Always work against the current `scope/vX.Y.Z`. Feature branches are per **domain**
   (`feat/recording`, `feat/territory`, …) and PR into scope — never into `release/*` or `main`. The
   one exception is a **small change** committed straight to scope (next section).
2. `scope/vX.Y.Z` MUST target `release/vX.Y.Z`. Never merge `scope/*` directly into `main`.
3. `release/vX.Y.Z` MUST target `main`. Promotion is PR-based and **merged manually by the founder**
   — automation never merges to `main`.
4. PR titles MUST be `city-turfer - <branch-name>` (e.g. `city-turfer - feat/recording`).
5. Merge commits, not squash (keeps conventional commits for the changelog). Scope → release PRs
   start as **draft**.
6. **Pin at cut:** the first commit on `scope/vX.Y.0` sets `version` to `X.Y.0` in all ten
   `package.json` files: the root, `apps/admin`, `apps/api`, `apps/mobile`, `apps/storybook`,
   `apps/web`, `packages/brand`, `packages/config`, `packages/core` and `packages/ui` (as in
   `20431a7`; the two `@interdisciplinary/*` packages carry no version). On merge to `main`,
   `release.yml` runs `commit-and-tag-version --release-as X.Y.0`, writes `CHANGELOG.md` and pushes
   tag `vX.Y.0`. Tags are never created by hand.
   - **The release commit also bumps `apps/mobile/app.json`** `expo.version` (`.versionrc.json`
     `bumpFiles`, through `tools/release/app-json-version-updater.cjs`; v0.10.0's `8f21e57` touched
     only `CHANGELOG.md` and `app.json`). That field is part of the runtime fingerprint, so the
     release commit itself makes OTA updates stop matching builds installed before it (the
     fingerprint a release PR lists is the one from before the bump). Open risk, not yet decided:
     `docs/decisions/design-system-2026-10-19.md`.
   - **v0.11.0 (JS only), measured 2026-10-24 on `scope/v0.11.0`:** the fingerprint equals `main`'s
     (tag `v0.10.0`): iOS `06aca0e17e430961e1ccb2fd755db451c830efda`, Android
     `ab6e3dbbd0c2ab97a3bc6e8395b0b376a0bb4684`. The release commit's `app.json` bump to 0.11.0
     (`34b3d17`, 2026-10-24) changes it, so builds installed from `v0.10.0` get no OTA published
     from the `v0.11.0` tag. The founder chooses one of (not decided here):
     1. Publish the v0.11.0 OTA from the release head **before** the bump (fingerprint as above),
        then let the release commit land.
     2. Skip `SourceSkips.ExpoConfigVersions` in `apps/mobile/fingerprint.config.js` so the version
        no longer counts. Editing that config is itself a fingerprint change (measured: iOS moves to
        `066c88f8…`), so it cuts off every binary installed before it; only worth it together with a
        reinstall.
     3. Reinstall the phones from the `v0.11.0` tag after the release and publish later OTAs from
        there.
7. Fixes after promotion to release: short `fix/<slug>` branch PR'd into `release/vX.Y.0`, then
   merged back down into the next scope.
8. Hotfixes on `main` (`hotfix/*`) must be merged back down into the active `release/*` and
   `scope/*`.
9. Scope → release and release → main PRs carry screenshots of every surface, demo data only
   ([Screenshots in release PRs](#screenshots-in-release-prs)). Decided by the founder, 2026-11-12.
10. **Every release branch carries the version's QA record, `docs/sessions/v<X.Y.Z>-qa.md`**, and
    release QA runs on this machine, not in GitHub Actions ([The QA record](#the-qa-record)).
    Decided by the founder, 2026-12-28, adapted from youdesc's QA record.

## Small changes straight to scope

A small change may be committed and pushed directly to the active `scope/vX.Y.Z`, without a feature
branch or PR. Everything else takes the flow above. This section is the one definition of **small**;
skills and agents link here instead of restating it. Small means all of:

- **One logical change in a handful of files, reviewable from the commit diff alone**: a copy or
  message tweak, a colour or token value, a CSS spacing fix, a doc correction, a one-function bug
  fix outside the denylist.
- **No file on the denylist below.** A change that touches any of these paths takes a branch and a
  PR, however small it looks.
- **The founder asked for it, or it is clearly trivial.** In doubt, use a branch and a PR.

**Denylist** (globs from the repo root):

- Device-only and data-loss paths, which tests cannot prove (CLAUDE.md):
  `apps/mobile/src/contexts/recording/**`, `apps/mobile/src/contexts/health-sync/**`,
  `apps/mobile/src/contexts/cloud-backup/**`, `apps/mobile/src/platform/**` (SQLite, migrations,
  outbox, `EventDispatcher`).
- Code that runs on the server or both sides, and auth, privacy or security code:
  `packages/core/**`, `apps/api/**` (routes, `openapi.json`, `drizzle/` migrations), `apps/admin/**`
  (its staff access tests need Postgres and are skipped locally), `apps/web/src/lib/api/**`, the
  portal's domains and routes (`apps/web/src/domains/{portal,auth,account,activities}/**`,
  `apps/web/src/app/[locale]/account/**`: sign-in, sessions, deletion, export),
  `apps/web/server.mjs`.
- Native and runtime-fingerprint files: `apps/mobile/app.json`, `apps/mobile/plugins/**`,
  `apps/mobile/modules/**`, `apps/mobile/react-native.config.js`,
  `apps/mobile/fingerprint.config.js`, `apps/mobile/eas.json`, and any dependency change in
  `packages/ui`.
- Dependencies: any `package.json` dependency change, `pnpm-lock.yaml`, `pnpm-workspace.yaml`,
  `.npmrc`.
- Guards, harness and release tooling: `CLAUDE.md`, `.claude/settings.json`, `.claude/hooks/**`,
  `.claude/agents/**`, `.claude/skills/**`, `tools/harness/**`, `tools/*audit*.mjs`,
  `tools/check-secret-files.mjs`, `tools/brand/**`, `tools/release/**`, `.husky/**`, `.github/**`,
  `commitlint.config.mjs`, `.versionrc.json`, `turbo.json`, `packages/config/**`,
  `packages/eslint-config/**`, `**/eslint.config.mjs`, `**/.dependency-cruiser.cjs`.

How:

1. Commit on top of the current `origin/scope/vX.Y.Z`: `git fetch origin`, then
   `git switch scope/vX.Y.Z && git pull --ff-only`, or `git switch --detach origin/scope/vX.Y.Z`
   when another worktree has the scope checked out.
2. Run the full gate before the push: `pnpm run check:secret-files -- --tracked` and
   `TURBO_FORCE=true pnpm run ci:quality` (no cached results) both pass. Together they are the
   quality gate, less the admin's Postgres tests (`apps/admin` is on the denylist). Run the
   `verify-change` checks for the touched area too: for example the web-motion visual and
   reduced-motion check for `apps/web`, `pnpm run brand:snapshot` for a `packages/brand` token (it
   reaches every surface and ships to the app as an OTA update).
3. Stage explicit paths, one Conventional Commit as usual (the hooks still run; never
   `--no-verify`).
4. **Review before the push**, unless the change is only copy or messages (`apps/*/messages/**`) or
   docs: run the `mobile-reviewer` agent on the staged diff (`git diff --staged`) and fix its
   blocker and should-fix findings (it reports nothing else: "What a review reports" in the
   `verify-change` skill). Name the review in the commit body (`Reviewed-by: mobile-reviewer`) so it
   can be told from an unreviewed commit later.
5. Push: `git push origin HEAD:refs/heads/scope/vX.Y.Z`. Never force: the server rejects a push that
   is not a fast-forward; then `git pull --rebase origin scope/vX.Y.Z` on the local commit, rerun
   the gate, push again.
6. Nothing runs on GitHub after the push: the gate of step 2 is the check. A failure found later
   (the next gate, `qa:release`) is fixed at once, on a branch with a PR if the fix is not itself
   small.

The commit lands in the CHANGELOG like any other (`release.yml` builds it from the Conventional
Commits on merge to `main`). It has no PR number: the session log and the scope → release PR body
list it by short SHA (`docs-engineer` reads them from `git log --first-parent`) and flag any direct
commit without a review (other than copy, messages or docs) as a blocking item. No CI runs after the
push ([CI](#ci)): the local gate before it is the only check until `qa:release`.

Guards: the `pre-bash` hook denies force-pushes, deletes and pushes to `main` in any refspec
spelling, and asks before a push of another branch onto `release/*` or onto a scope older than the
active one. Recommended, founder action: a GitHub ruleset on `main`, `release/*` and `scope/*` (no
force-push, no deletion; PR required on `main` and `release/*`), since the client hook is otherwise
the only guard.

Never directly on `release/*` or `main`: fixes after promotion still go through a `fix/<slug>` PR
(rule 7).

## Commits

Conventional Commits, enforced by commitlint (`commitlint.config.mjs`) in the husky `commit-msg`
hook and, over `origin/main..HEAD`, in `pnpm qa:release`: `type(scope): description` — types: feat,
fix, perf, refactor, docs, test, ci, chore, style, build, revert. Scopes = bounded contexts / areas
(commitlint doesn't restrict them): `identity`, `recording`, `activity-log`, `territory`,
`cloud-backup`, `health-sync`, `platform`, `core`, `app`, `web`, `api`, `admin`, `brand`, `ui`,
`e2e`, `tooling`, `harness`, `release`.

`CHANGELOG.md` is generated from these commits by `commit-and-tag-version` (`.versionrc.json`):
Features, Bug Fixes, Performance, Refactoring, Documentation, Tests, CI/CD (chore/style/build
hidden). Don't edit it by hand.

## Mobile specifics

- **OTA vs native:** JS-only changes ship as EAS Updates on channel `production`
  (`pnpm -C apps/mobile dlx eas-cli update --channel production --environment production`). Anything
  that changes the runtime fingerprint (native modules, `app.json` including its `version`, config
  plugins, permissions, icons, splash) needs a rebuild + reinstall — say so in the PR's "Risk &
  rollback".
- A release PR lists the runtime fingerprint it ships
  (`pnpm -C apps/mobile exec expo-updates fingerprint:generate --platform ios`).

## Screenshots in release PRs

Every `scope/*` → `release/*` and `release/*` → `main` PR carries screenshots of every feature as a
global review. Feature PRs may add them for a visible change; they are not required there.

1. **Shoot** on the PR head: each surface at phone and desktop width. `pnpm run brand:snapshot`
   covers the website, portal, `/branding`, both Swaggers and Storybook (needs `pnpm run web:dev`,
   the API and a Storybook static build); the admin by hand at `/admin` (its login page, no staff
   data). App screens come from the iOS Simulator (`xcrun simctl io booted screenshot <file>`),
   signed in as `demo@cityturfer.com` (Gdańsk demo history, `apps/mobile/src/dev/gdansk-demo.ts`),
   or recording a fixture GPX replay (`apps/mobile/tools/sim-location.sh`). Images go to a temp
   folder, never into the repo.
2. **Look at every image before anything is published.** The repo is public. Only the demo account,
   the mock accounts and fixture replays may appear: never a real account, a real device's data or a
   real route, and no token, real e-mail address or real place someone lives. One doubtful image
   stops the publish. A defect you see is reported in the PR body, not fixed in the same step.
3. **Publish** to the `pr-assets` branch (images only, never merged anywhere) under `pr-<n>/`, in a
   separate worktree of that branch (the first time:
   `git worktree add --orphan -b pr-assets <dir>`), one commit
   `docs(release): screenshots for #<n>`, then push it. The founder pushes it, or the main session
   with the founder's OK for that push; agents never push it on their own.
4. **Embed** them in the PR body under `## Screenshots`, one row per surface, as
   `https://raw.githubusercontent.com/interdisciplinary-xyz/city-turfer/pr-assets/pr-<n>/<file>`,
   with the SHA they were shot on. A later push that changes what is visible means shooting again; a
   table from an older head is marked as such.

Checklist line for the PR body:
`- [ ] Screenshots of every surface (phone + desktop, app on the demo account) on head <sha>, checked for real data, under ## Screenshots`.

A screenshot is evidence of what the build renders, not a design review: `brand-designer` and
`art-director-specialist` still judge the look.

## The QA record

Adapted on 2026-12-28 from youdesc (`youtube-manager/docs/process/release-manager.md`, hard rule 12
and "QA results on the release PR"), with one change: **nothing runs in GitHub Actions**. The record
is written, checked and enforced on this machine.

- **The record.** `docs/sessions/v<X.Y.Z>-qa.md`, kept by `qa-engineer`, started from
  [`docs/quality/qa-record-template.md`](../quality/qa-record-template.md) when the scope opens. It
  holds two tool-written sections (the local gate and the Maestro run), the manual tests (this
  version's changes, the real-iPhone field test, the journey in English and Polish), each with a
  result (pass, fail #PR, known, n/a), and the sign-off.
- **`pnpm qa:release`** (`tools/qa/qa-release.mjs`), on a clean checkout of the release head after
  its last code change, writes both sections, each stamped with the commit it ran on:
  1. **Local gate**: the steps of `ci.yml` and `commit-naming.yml`: the secret-file guard,
     `ci:quality` with the Turbo cache off, and commitlint over `origin/main..HEAD`. The admin's
     Postgres tests run when `PAYLOAD_TEST_DATABASE_URL` points at a throwaway database, as in CI;
     without it the gate is INCOMPLETE.
  2. **E2E**: a Release build of the commit for the booted iOS Simulator, with the API URL baked in
     as `http://127.0.0.1:8787` (it starts the API dev server with `AUTH_FIXED_CODE` when none
     answers), then the whole Maestro suite (`apps/mobile/e2e/run.sh`). `apps/mobile/ios` is
     generated and gitignored, so it may be an older commit's: the step compares the commit's iOS
     fingerprint with the one the native project was generated for
     (`apps/mobile/ios/.qa-fingerprint`) and runs `expo prebuild --platform ios` first when they
     differ or none is recorded. The fingerprint goes into the stamp. PASS needs every flow of
     `apps/mobile/e2e/config.yaml` to run and pass; a skipped flow makes it INCOMPLETE, and `--flow`
     stamps a slice that can never ship.

  It refuses a tree with uncommitted changes, except the record itself and `.claude/agent-memory/`
  (notes that never ship), and exits 0 PASS, 1 FAIL, 2 INCOMPLETE.

- **`pnpm qa:check`** (`tools/qa/qa-check.mjs`, the rule in `tools/qa/check.mjs`):
  - into `release/*` (scope → release, a fix on the release branch): the record exists at the head.
  - into `main` (release → main): the head contains `origin/main`; both sections are stamped on an
    ancestor of the head, from a clean, whole run, with nothing but `docs/**` and
    `.claude/agent-memory/**` changed since; each is PASS or waived by name
    (`<!-- qa:waive {"section":…,"reason":…,"by":…} -->`, the founder's call); every manual row has
    a result; every sign-off box is ticked.

  `pnpm qa:check --pr <n>` checks a PR's head as pushed, `--post-status` sets the commit status
  `release-qa` on it through the API (no Actions minutes), so the PR shows the result.

- **Where it holds.**
  - The Claude hook (`.claude/hooks/pre-bash.mjs`) runs `qa:check --pr` before every `gh pr merge`
    and `gh api …/pulls/<n>/merge`, in the checkout the command runs in, and refuses the merge when
    it fails. It gives the check 8 s (the hook itself has 10 s); a check that cannot answer in time,
    or a merge whose PR it cannot name, gets a confirmation prompt, never a pass.
  - `.husky/pre-push` runs it on a direct push to `release/*` or `main`.
  - **A merge clicked on github.com is not held by anything yet.** `qa:check --pr <n> --post-status`
    puts a `release-qa` status on the PR head (a step of the record's sign-off); making `release-qa`
    a required check in branch protection, so the button waits for it, is the founder's decision.
- **What a stamp proves.** It is text in a Markdown file: `qa:check` proves it is well formed and
  names a commit the head contains, with no code changed since, but not that `qa:release` wrote it.
  The review of the commit that adds the record is the control: its diff changes only the record.

## Hooks

- `pre-commit`: the secret-file guard (`tools/check-secret-files.mjs`) first, then lint-staged
  (ESLint --fix, then Prettier).
- `commit-msg`: commitlint.
- `pre-push`: `pnpm exec turbo run typecheck arch test:unit` (`ci:quality` before the push adds
  Prettier, ESLint, the builds and the audits), and `qa:check` on a direct push to `release/*` or
  `main` ([The QA record](#the-qa-record)). Never skipped with `--no-verify`, docs-only pushes
  included.

## CI

**No workflow runs on its own except the release.** The gate runs on the developer's machine, so it
costs no GitHub Actions minutes:

- before every push: `pnpm run ci:quality` (the `ship-branch` and `verify-change` skills), with the
  husky hooks (secret-file guard and commitlint on commit, types, arch and unit tests on push);
- per version: `pnpm qa:release` runs the whole gate (secret files, `ci:quality` with the Turbo
  cache off, commitlint over `origin/main..HEAD`, the admin's Postgres tests) and the Maestro suite,
  and writes the results into the QA record; `pnpm qa:check` holds merges into `release/*` and
  `main` to it ([The QA record](#the-qa-record)).

`.github/workflows/ci.yml` (secret files, `ci:quality`, the admin's Postgres tests on a throwaway
Postgres 17) and `commit-naming.yml` (commitlint) stay runnable by hand (Actions → Run workflow) for
a cross-check on a clean runner; neither starts on a PR or a push. A PR shows the QA result as the
`release-qa` commit status (`pnpm qa:check -- --pr <n> --post-status`), not as a CI check.

`release.yml` is the one workflow on a trigger: a push to `main` (the merged release PR) runs
`commit-and-tag-version`, which tags the version and writes `CHANGELOG.md`, about a minute per
release. It used to wait for CI to pass on `main`; the QA record now gates that merge instead. While
the organisation's Actions are locked (billing, 2026-12-28) it cannot run either: the founder clears
that before merging a release into `main`.
