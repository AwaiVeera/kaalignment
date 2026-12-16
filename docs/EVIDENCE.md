# Evidence table

| # | Claim | Level | Evidence | Date |
|---|-------|-------|----------|------|
| 1 | Session runs in a Linux x86_64 cloud container (Ubuntu 24.04), not on the Mac | VERIFIED | `uname -m`, `/etc/os-release` | 2026-12-16 |
| 2 | Git 2.43.0, gh 2.89.0, Node 22.23.5, npm 10.9.9, Claude Code 2.1.348 present in container | VERIFIED | `--version` output | 2026-12-16 |
| 3 | adb and firebase CLI are not installed in container | VERIFIED | `command -v` | 2026-12-16 |
| 4 | Signed-in GitHub login is `AwaiVeera` | VERIFIED | `gh api user --jq .login` | 2026-12-16 |
| 5 | A separate, existing NavaFit site repository is out of scope and was left untouched (read only, nothing pushed) | VERIFIED | read-only clone | 2026-12-16 |
| 6 | npm `latest` tag for `expo` is 58.1.3; `next` is 59.0.2 | VERIFIED | `npm view expo dist-tags` | 2026-12-16 |
| 7 | firebase-tools current npm version is 15.40.0 | VERIFIED | `npm view firebase-tools version` | 2026-12-16 |
| 8 | Firebase tooling: no signed-in user, no active project, no firebase.json detected at session start | VERIFIED | Firebase plugin environment read | 2026-12-16 |
| 9 | Mac preflight (architecture, macOS, Xcode, simulators, Java, adb) | NOT RUN | Mac folders are listed but not offered to cloud sessions | 2026-12-16 |
| 10 | Real Firebase project IDs, billing plan and IAM | NOT RUN | Not signed in to Firebase; none requested | 2026-12-16 |
| 11 | Tool choices are "the most advanced / trending for November 2026" | ASSUMED | Only item 6 supports this, and only for Expo's stable channel | 2026-12-16 |
| 12 | This repository (`kaalignment`) is public; default branch is `NavaFit` | VERIFIED | `gh api repos/AwaiVeera/kaalignment` | 2026-12-16 |
| 13 | Emulator config in `firebase.json` | NOT RUN | Firebase CLI not installed; config untested | 2026-12-16 |
| 14 | Expo SDK 58 default template installed with exact pins (expo 58.1.3, react-native 0.88.2, typescript 6.0.3, eslint 9.39.5); `npm ci` from the lockfile succeeds | VERIFIED | `npm ci` | 2026-12-16 |
| 15 | Typecheck, lint and a web export pass on the unmodified template | VERIFIED | `npm run typecheck`, `npm run lint`, `expo export --platform web` | 2026-12-16 |
| 16 | `expo-doctor`: 18 of 20 checks pass; the 2 failures are checks that need Expo's online API, which this container cannot reach | NOT RUN (2 checks) | `npx expo-doctor` | 2026-12-16 |
| 17 | App runs on iOS simulator, Android emulator or a physical device | NOT RUN | No Mac or device attached to this session | 2026-12-16 |

## First slice (Invite → Today → Session Prep → Workout → Recap), 2026-12-16

Status labels below are the master prompt's. Everything here ran in a Linux cloud container.

| Screen / case | What was shown | Status | Evidence |
|---|---|---|---|
| E02 invite: valid, invalid, expired, already used | Correct message for each; valid code opens Today | fixture-tested (unit + web) | `tests/redeem.test.ts`, web walkthrough |
| D01 Today: next session and why, in-progress, finished-unsaved, sync pending, no plan | States render and lead to the right screen | fixture-tested (web) | web walkthrough; "no plan" state not exercised |
| D02 check-in: save, skip, prefer not to say | Optional; stored on device only | fixture-tested (web) | web walkthrough |
| T03 prep: space, equipment, alternatives, unknown session | Renders; unknown id handled | fixture-tested (web) | web walkthrough |
| T04 player: log set, pause/resume, swap, stop with confirm, timer | Works; timer frozen while paused | fixture-tested (unit + web) | `tests/machine.test.ts`, web walkthrough |
| T05 recap: complete, partial, save, retry | Honest save state; no duplicate on retry | fixture-tested (unit + web) | `tests/sync.test.ts`, web walkthrough |
| QA/P04 double tap on log set | One set recorded | fixture-tested (unit + web) | `tests/machine.test.ts` |
| QA/P05 kill app mid-workout | State and timer restored after a browser reload | fixture-tested (web reload only) | web walkthrough; **not** a phone app kill |
| QA/P02 start cached plan offline | Simulated-offline flag only; real network loss not tested | blocked/unverified | — |
| N020 offline retry saves once | One remote write after failures and a duplicate delivery | fixture-tested (unit, simulated remote) | `tests/sync.test.ts` |
| Member isolation on one device | Sign-out removes stored data; a second member starts fresh | fixture-tested (web) | web walkthrough |
| Colour contrast | All text pairs ≥ 4.5:1, border ≥ 3:1, light and dark | fixture-tested (computed) | `tests/theme.test.ts` |
| Unit tests | 51 passed, 0 failed | fixture-tested | `npm test` |
| Web walkthrough | 46 of 46 checks passed in headless Chromium, 390×844 | fixture-tested (web) | `tests/e2e/`, screenshots in `docs/evidence/first-slice/` |
| CI workflow | First run on commit `eeeac3e` succeeded (locked install, typecheck, lint, 51 tests) | fixture-tested | GitHub Actions run 49801423294 |
| iOS and Android builds, simulators, physical phones | — | blocked/unverified | No Mac or device in this session |
| VoiceOver, TalkBack, Dynamic Type, Reduce Motion (QA/P03, P06, P07) | Roles, labels and live regions are set in code; none tested with a screen reader | blocked/unverified | — |
| Touch latency and cold start targets (QA/P08, P09) | Not measured | blocked/unverified | — |
| Firebase rules, emulator, two-user isolation on a server (N009, QA/G01) | Not started | blocked/unverified | — |

## Draft curriculum and setup screens, 2026-12-16

| Screen / case | What was shown | Status | Evidence |
|---|---|---|---|
| Curriculum (N012) | A 4-week, 12-session draft written by Claude for Awai to correct | proposed — **not** coach-approved | `docs/CURRICULUM_DRAFT.md` |
| Curriculum document matches the app | The document is generated from the app content and a test fails if they differ | fixture-tested | `tests/curriculum-doc.test.ts` |
| E04 welcome, E05 goals, E06 equipment, E07 eligibility | Steps in order; beginner preselected; cannot skip ahead; resumes after reload | fixture-tested (unit + web) | `tests/setup.test.ts`, web walkthrough |
| E07 under 18 | Told the pilot is adults only; cannot reach Today; can correct a wrong answer | fixture-tested (unit + web) | same |
| E07 pilot notice wording | Draft text written by Claude, labelled "not yet reviewed" in the app | proposed — needs Awai and a privacy reviewer | `src/features/onboarding/setup.ts` |
| E03 sign-in | Not built: needs a decision on the sign-in provider | blocked/unverified | — |
| No-club member | Club exercises start on the no-equipment version; can switch to the club | fixture-tested (unit + web) | `tests/machine.test.ts`, web walkthrough |
| Selected / disabled / expanded states exposed to assistive tech on web | Found missing in the web build, fixed by using `aria-*` props; radio state now reported | fixture-tested (web, automated query only) | web walkthrough; **not** tested with a screen reader |
| Unit tests | 61 passed, 0 failed | fixture-tested | `npm test` |
| Web walkthrough | 66 of 66 checks passed in headless Chromium, 390×844 | fixture-tested (web) | `tests/e2e/`, `docs/evidence/` |
