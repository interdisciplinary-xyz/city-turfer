---
status: canonical
verified: 2026-10-31
owner: founder
scope: [apps/mobile/e2e, apps/mobile/tools/e2e]
summary: Maestro critical paths, flow inventory, known gaps and how to add a flow
---

# E2E: critical paths and flow inventory

The Maestro suite in `apps/mobile/e2e/` is the regression lock for what a runner does with the app.
Run it with `pnpm run test:e2e` (`apps/mobile/e2e/run.sh`, iOS Simulator, location pre-granted,
flows run in the order of `apps/mobile/e2e/config.yaml`). `pnpm run e2e:audit` (part of
`ci:quality`) statically checks that this document, `config.yaml`, the flows and the `testID`s in
`apps/mobile/src/` agree. It does not run the app.

Adapted from empatalk's E2E doc (quality/E2E.md in that repo).

## 1. Critical paths

A critical path is a journey that, if broken, loses a user's data or breaks the product promise
(record, own the streets). Every row must name an existing flow, or say `unit-only` when there is
none; the audit enforces this. Gaps are listed honestly in section 3.

| ID    | Critical path                                                                                                                                                                                                                        | Flows                               | Coverage                                                                                                                                                                                                                                                              |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CP-1  | Sign in (wrong password rejected, session survives restart), sign out                                                                                                                                                                | `01-auth`, `08-sign-out`            | Covered                                                                                                                                                                                                                                                               |
| CP-2  | Record a run, pause/resume, hold to finish, activity with turf gained                                                                                                                                                                | `02-record-run`, `04-too-short`     | Covered                                                                                                                                                                                                                                                               |
| CP-3  | Recording continues while the app is backgrounded (simulated walk)                                                                                                                                                                   | `03-background-recording`           | Covered on simulator only                                                                                                                                                                                                                                             |
| CP-4  | Kill the app mid-recording and recover the session on relaunch                                                                                                                                                                       | none, unit-only                     | Unit-only (`end-to-end.test.ts`)                                                                                                                                                                                                                                      |
| CP-5  | Turf appears after an activity and on the Turf map                                                                                                                                                                                   | `02-record-run`, `06-turf-map`      | Covered                                                                                                                                                                                                                                                               |
| CP-6  | Deleting an activity releases its turf                                                                                                                                                                                               | `07-delete-activity`                | Row only: turf not asserted                                                                                                                                                                                                                                           |
| CP-7  | Dashboard: week stats, recent activities, achievements, Stats links                                                                                                                                                                  | `10-dashboard`, `05-history-detail` | Covered                                                                                                                                                                                                                                                               |
| CP-8  | Me drawer: Profile, Account, City, Info, tap-outside closes, Achievements                                                                                                                                                            | `09-me-menu`                        | Covered                                                                                                                                                                                                                                                               |
| CP-9  | Apple Health: connect, import workouts with routes (iOS)                                                                                                                                                                             | `11-apple-health`                   | Simulator only; Watch on device                                                                                                                                                                                                                                       |
| CP-10 | Home City: pick a city (accent-free search) from Me and from the Record tab, Turf Map chip, clear it                                                                                                                                 | `12-home-city`                      | Chip asserted; camera position checked by screenshot only                                                                                                                                                                                                             |
| CP-11 | Record tab turf toggle: on by default, hides and shows the turf, remembered, available while recording                                                                                                                               | `13-record-turf`                    | Toggle state asserted; the turf on the map checked by screenshot only                                                                                                                                                                                                 |
| CP-12 | Account tab: with a code-signed-in account, rename (header shows it), change email, set the account password (breached refused), sign in with it, remove it                                                                          | `15-account-settings`               | Needs the API dev server (`AUTH_FIXED_CODE`); types into the shown password field, the hidden one is a manual check (Known gaps); about 2 min waiting out the 1-step-up-code-a-minute limit                                                                           |
| CP-13 | Language setting: Polish on Info, Dashboard, Stats and Record, survives a restart, System brings English back (always left on System)                                                                                                | `16-language`                       | Simulator only; plural forms and long Polish words checked by screenshot                                                                                                                                                                                              |
| CP-14 | Local profile backup: admin@ gets "Email me a code" on Info, a wrong code is refused, the right one links and turns backup on; the app password then opens it with no server credentials and the offer is back                       | `17-local-profile-backup`           | Needs the API dev server (admin@ takes the fixed code on PGlite); server side proven by `pnpm test:chain` (`local-profile-backup.test.ts`); Simulator run: 2026-10-24 (iOS 26.1)                                                                                      |
| CP-15 | Share photo: from History, pick a library photo, 9:16 card preview with layout, turf and place controls, Share opens the system share sheet; after Finish the "Share a photo?" prompt (Not now, Don't ask again, never from History) | `20-share-photo`, `21-share-prompt` | Simulator only, library path (no camera on the Simulator; `run.sh` adds `apps/mobile/e2e/fixtures/share-photo.png` to the library); the shared JPEG's size and EXIF checked by hand, see `docs/plans/share-photo-2026-11-11.md`; Instagram and WhatsApp need a device |

## 2. Flow inventory

| Flow                      | Tag(s)                | Purpose                                                                                                |
| ------------------------- | --------------------- | ------------------------------------------------------------------------------------------------------ |
| `01-auth`                 | auth                  | Wrong password rejected, admin account accepted, session persists                                      |
| `02-record-run`           | recording             | Live distance grows, pause/resume, finish, turf gained                                                 |
| `03-background-recording` | recording, background | Home button, simulated 220 m walk, distance grew after foregrounding                                   |
| `04-too-short`            | recording             | Fewer than 2 points: finish refused, Discard offered                                                   |
| `05-history-detail`       | history               | Recent activities, See all, detail stats and turf gained                                               |
| `06-turf-map`             | turf                  | Demo history seeds turf; summary and type filters                                                      |
| `07-delete-activity`      | history               | Delete confirmation, row disappears from History                                                       |
| `09-me-menu`              | me                    | Drawer items, tap outside closes, Profile and Achievements                                             |
| `10-dashboard`            | dashboard             | Greeting, week distance, recent item, achievements, Stats to History                                   |
| `11-apple-health`         | health                | iOS: connect Health, seed sample workouts, import 3 with routes                                        |
| `12-home-city`            | turf                  | Pick, change and clear the Home City from Me and the Record tab                                        |
| `13-record-turf`          | recording, turf       | Record tab turf toggle: default on, remembered, works while recording                                  |
| `14-rename-activity`      | history               | Rename from the detail screen: empty name refused, new name in History                                 |
| `15-account-settings`     | account               | Live API: rename, change email, set/breached/use/remove account password                               |
| `16-language`             | me                    | Language setting: Polish on Info/Dashboard/Stats/Record, restart keeps it, System returns English      |
| `17-local-profile-backup` | account               | Live API: admin@ links its backup with an e-mailed code, password sign-in leaves no credentials        |
| `18-districts`            | turf                  | Warsaw districts (seeds turf if none): summary, row share, row and map selection, Current city         |
| `19-daily-goal`           | me                    | Daily goal: open the editor, step and save a value, Dashboard card reads "of N min", change, turn off  |
| `20-share-photo`          | share, history        | History activity, Share photo, library pick, card layouts, turf and place controls, system share sheet |
| `21-share-prompt`         | share, recording      | After Finish: Share a photo? prompt, Not now, never from History, Don't ask again (3 recordings)       |
| `08-sign-out`             | auth                  | Sign out returns to sign-in (signs in to admin first if needed). Runs last: it ends the session        |

Allowed tags are fixed in `apps/mobile/tools/e2e/audit.mjs`
(`auth recording background history turf me dashboard health account share`). Subflows in
`apps/mobile/e2e/subflows/` are not flows; `travel-*.yaml` are generated by
`apps/mobile/tools/e2e/gpx-to-travel.mjs` from GPX fixtures.

### Running `15-account-settings` and `17-local-profile-backup`

It talks to a real API, so it needs both ends set up (the app bundle is the part people forget).
`17-local-profile-backup` needs the same setup but uses the app's own admin@cityturfer.com, which
the PGlite dev server knows and accepts the fixed code for (no `@e2e.cityturfer.test` address); with
a server on another port set `E2E_API_URL` for `run.sh` and the same URL in `EXPO_PUBLIC_API_URL`:

```bash
AUTH_FIXED_CODE=000000 pnpm --filter @cityturfer/api dev                   # API on :8787 (PGlite)
EXPO_PUBLIC_API_URL=http://127.0.0.1:8787 pnpm -C apps/mobile start        # Metro bakes the URL in
AUTH_FIXED_CODE=000000 apps/mobile/e2e/run.sh 15-account-settings
```

`run.sh` refuses the flow when the API is down; in a full run it then skips tag `account` and says
so. The flow makes up two `@e2e.cityturfer.test` addresses per run (nothing to clean up) and waits
out the one bucket it would otherwise hit: step-up codes are limited to 1 a minute per user, in a
bucket of their own (sign-in and new-address codes use the address's buckets, 1 a minute and 3 per
10 minutes, and the fresh addresses are asked once each). So it waits before the second and third
step-up code and spends about 2 minutes asleep on purpose.

## 3. Known gaps

- **CP-4 kill recovery has no Maestro flow.** Maestro cannot reliably kill the app mid-recording and
  keep the simulated route going. It is covered by the orphaned-tracker recovery unit test in
  `apps/mobile/src/__tests__/end-to-end.test.ts` and by the manual step in
  [`smoke-test.md`](./smoke-test.md). Do not treat the unit test as proof that background recovery
  works on a device.
- **CP-6 asserts the History row, not the Turf map.** The flow checks the deleted row is gone. It
  does not check that the turf cells are released; that is covered by Territory unit tests only.
- **CP-3 uses simulated movement.** It proves the background task path on the simulator, not iOS
  behaviour with the screen locked on a real device. Use the smoke test for that.
- **CP-9 export is unit-tested, not in Maestro.** Saving a recording to Apple Health is checked in
  `apps/mobile/src/__tests__/apple-health.test.ts` and was verified once on the Simulator (the
  `hs_links` export row, and the next import skipping our own workout). Apple Watch workouts can
  only be tested on a device.
- **CP-12 runs on the shown password field only.** The number-pad code fields are submitted with
  `pressKey: Enter` (`hideKeyboard` failed on the iOS 26.1 simulator, #158). Typed into the hidden
  new-password field (`secureTextEntry` with `textContentType='newPassword'`), only the first
  character arrived on the iOS 26.1 and iOS 27 simulators; the cause was never traced (iOS Strong
  Password autofill, or Maestro typing into a secure field). Since 2026-12-28 the flow taps Show
  password first and passes on the iOS 27 Simulator (Release build): rename, e-mail change, the
  breached password refused, set, sign in with it, remove. **The default path, a hidden field with
  Strong Password autofill, is not covered**: it is a manual row of each QA record (set an account
  password with the field hidden, on an iPhone). `08-sign-out` does not depend on CP-12.
- **iOS "Save Password?" is invisible to Maestro (iOS 27 Simulator).** The sheet belongs to a system
  process: while it is up Maestro sees none of its buttons and none of the app, so it cannot be
  found by text. It comes up a moment after a password leaves the screen, also after a wrong one
  when the email is edited, and swallows what is typed next (`01-auth` failed on it, 2026-12-28).
  `subflows/dismiss-save-password.yaml` detects it by the screen's own ids going missing and taps
  where Not Now sits (a point, tuned on the iPhone 17 Pro Simulator); `subflows/sign-in.yaml` calls
  it before typing the email and after submitting the password.
- **The suite runs on Release builds too** (`pnpm qa:release`). Developer tools then show only after
  five long-presses on the Info screen's version line: `subflows/dev-tools.yaml` does that before a
  flow taps `seed-demo` or `seed-health`. `subflows/launch.yaml` takes the Dashboard tab as signed
  in, since an earlier flow may leave the taller Dashboard scrolled past its greeting.
- **The Apple Health sheet changed on iOS 27.** After Turn On All, Continue sits at the bottom of a
  scrolling page (Maestro also reports an off-layout "Allow" there, which does nothing), then the
  history page asks for Allow. `11-apple-health` scrolls to Continue on iOS 27 and taps Allow on iOS
  26 and before.
- Android has no Maestro run today.

- **Share photo has no camera or Instagram coverage.** The Simulator has no camera, so
  `20-share-photo` covers the library path only; the camera permission flow, Instagram, WhatsApp and
  Android need a device. `21-share-prompt` leaves the profile on Don't ask again (a Keychain flag):
  rerun it alone only after `xcrun simctl keychain booted reset`. `finish.yaml` (a saved Finish)
  waits for the after-Finish prompt by its `share-prompt-dismiss` id and dismisses it, so the other
  recording flows still see `turf-gained`; `finish-too-short.yaml` handles the too-short alert
  (matched by text: a system alert has no test ID).

## 4. Adding a flow

1. Add a flow file to `apps/mobile/e2e/` (named NN-name.yaml, the next free number) with
   `tags: [...]` from the allowed set. Prefer `id:` selectors; add the `testID` in
   `apps/mobile/src/` first.
2. Add it to `flowsOrder` in `apps/mobile/e2e/config.yaml` (keep `08-sign-out` last).
3. Map it to a critical path in section 1 (or add a CP row), then run `pnpm run e2e:audit`.
4. No commented-out steps: delete them or fix the flow.

## 5. The website's Playwright suite (apps/web/e2e)

Separate from the Maestro flows: it drives the built static export of `apps/web` in Chromium (the
landing page, the signed-in portal against an in-memory API).
`pnpm --filter @cityturfer/web run test:e2e` builds first with `test:e2e:build`, which sets dummy
`example.invalid` values for `NEXT_PUBLIC_WAITLIST_FORM_URL`, `NEXT_PUBLIC_WAITLIST_CONTROLLER` and
`NEXT_PUBLIC_CONTACT_EMAIL`: the landing tests need the waitlist form in Join, which a build without
those variables leaves out (`site-server.mjs` refuses such an export). The form is never submitted.
`test:e2e:run` runs the suite against the `out/` that exists. `test:e2e:closed` builds without the
waitlist variables and runs `landing-closed.spec.ts` (seven sections, the closed line, no form);
`test:e2e` chains it after the main run, so one command covers both builds (the closed build is what
production gets until the Brevo values are set). Playwright needs free ports (`E2E_SITE_PORT`,
`E2E_API_PORT`) when the defaults are taken. CI (`ci:quality`) does not run this suite.

**Landing spec:** #238 brought the homepage sections back and updated `landing.spec.ts` and the new
`landing-closed.spec.ts` to match; the suite last passed on `2959558` (52/52, 2026-11-12), and has
not been run since #238.
