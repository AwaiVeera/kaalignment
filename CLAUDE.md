# KaaLignment : (Ai Coaching By VM23G) — working rules

Product owner: Awai Veera. This is a NEW, standalone app. It is unrelated to the NavaFit Alignment website and the NavaFit stopwatch.

## Hard rules
1. New app only. Never touch the NavaFit Alignment site or the NavaFit stopwatch: no reuse, edits, pushes, unpublishing or deletion.
2. Backend is Firebase. No Supabase, SQL migrations, RLS or Supabase MCP.
3. No spending, paid cloud activation, outreach, production writes, deletions or public releases without Awai's explicit approval.
4. No dependency or tool install without review: show name, exact version, and why, first.
5. No real member health data, credentials or secret-bearing dumps in any AI tool or in this repo. Synthetic data only.
6. Never use a permission-bypass mode.
7. Label every claim with its evidence level (see docs/EVIDENCE.md). Never say verified, latest, safe or live without support.
8. Verify the signed-in GitHub login before any remote write. This repository is public: nothing private, internal or secret is ever committed.
9. Firebase work runs against the emulator with project ID `demo-kaalignment` until real project IDs and IAM are resolved.
10. Stay on the first slice: Invite -> Today -> Session Prep -> Workout -> Recap.

## Where things are
- Routes: `src/app/` (screen IDs from the master prompt are noted at the top of each file).
- Logic with no React in it: `src/features/` (content fixtures, invite, session machine, sync, storage).
- Shared UI: `src/ui/`, tokens in `src/constants/theme.ts`.
- Programme content: `src/features/content/fixtures.ts`. After changing it run `npm run curriculum` to regenerate `docs/CURRICULUM_DRAFT.md`.
- Use `aria-*` props (not `accessibilityState`) so states reach the web build.
- Tests: `tests/` (`npm test`); browser walkthrough in `tests/e2e/` (manual).
- Decisions that differ from the master prompt: `docs/DECISIONS.md`.
- Before calling work done: `npm run typecheck && npm run lint && npm test`.

## Stack
- Expo SDK 58 (expo 58.1.3, React Native 0.88.2), exact versions pinned in `package.json` with a committed `package-lock.json`. Installed.
- Node 22 (`.nvmrc`).
- Firebase Auth / Firestore / Functions / Storage via the Local Emulator Suite. Not yet installed.

## Evidence levels
- VERIFIED: checked by a command or tool in this session; output recorded.
- REPORTED: stated by Awai or the master prompt; not independently checked.
- ASSUMED: working assumption; must be confirmed before it is relied on.
- NOT RUN: check could not run; reason recorded.
