# Decision log

Differences from the master prompt, and choices made while building. Newest last.

| # | Date | Decision | Why | Status |
|---|------|----------|-----|--------|
| 1 | 2026-12-16 | App is named **KaaLignment : (Ai Coaching By VM23G)**, not "NavaFit Alignment". | Awai's instruction: the app is unrelated to the NavaFit Alignment site. | owner-confirmed |
| 2 | 2026-12-16 | Repository is `AwaiVeera/kaalignment`, not `navafit-alignment`. | That name already holds the live NavaFit site, which must not be touched. | owner-confirmed |
| 3 | 2026-12-16 | Repository is currently **public**; the prompt says private by default. | Created public by Awai. Nothing secret is committed. | open: Awai to switch to private or confirm |
| 4 | 2026-12-16 | Default branch is `NavaFit`, not `main`. Work is pushed to it directly, no pull requests. | Created that way; Awai asked for direct pushes on this new repo. Branch protection (N005) is not set up. | open |
| 5 | 2026-12-16 | Node 22 (`.nvmrc`). The prompt lists Node 24.23.0 as a historical candidate, not a requirement. | Node 22.23.5 is what the build environment provides and what the tests ran on. | proposed |
| 6 | 2026-12-16 | Expo SDK 58 (expo 58.1.3), all versions pinned exactly. | npm's stable tag for `expo` on this date; the prompt's initial candidate line. | fixture-tested (web only) |
| 7 | 2026-12-16 | No Firebase SDK in the first slice. Invite redemption and sync are local fakes behind the same contracts. | The prompt says to choose React Native Firebase vs the JS SDK only after tests; nothing in this slice needs a server. | proposed |
| 8 | 2026-12-16 | Sessions and exercises are a **draft** 4-week programme written by Claude at Awai's request, labelled "Draft — awaiting Awai's review" in the app. Supersedes the three placeholder sessions. | Awai chose "you draft, I correct". | open: Awai to review `docs/CURRICULUM_DRAFT.md` |
| 9 | 2026-12-16 | No bundle identifier, EAS project ID or Firebase project ID is set. | None has been confirmed; the prompt forbids guessed identifiers. | blocked on N004/N010 |
| 10 | 2026-12-16 | Web output is a single-page export. | Member state lives on the device, so server rendering has nothing to render. | proposed |
| 11 | 2026-12-16 | Only two tabs: Today and Train. | The prompt says not to show a dead tab; Progress, Coach, Fuel and Profile are not built. | proposed |
| 12 | 2026-12-16 | Setup answers (goal, experience, time) are collected but do not change the programme yet. The only answer with an effect is "no mudgar". | One Foundations programme exists; the app says so on the screen instead of implying personalisation. | proposed |
| 13 | 2026-12-16 | Sign-in (E03) is skipped; an invite code alone identifies the test member. | Choosing a sign-in provider is an account and policy decision for Awai. | blocked on provider decision |
| 14 | 2026-12-16 | Phone testing is deferred; work continues in the cloud with browser testing. | Awai's choice. | owner-confirmed |
| 15 | 2026-12-16 | Accessibility states use `aria-*` props instead of `accessibilityState`. | `accessibilityState` was not reaching the web build. Native behaviour is untested. | fixture-tested (web) |
