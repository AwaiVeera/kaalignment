# KaaLignment : (Ai Coaching By VM23G)

A new, standalone coaching app. First slice: Invite → Today → Session Prep → Workout → Recap, built with synthetic data only.

- Working rules: [CLAUDE.md](CLAUDE.md)
- What has and has not been checked: [docs/EVIDENCE.md](docs/EVIDENCE.md)

Status: first slice built with made-up members and placeholder sessions, tested as a web build only. No Firebase, sign-in, video or real data yet. Not yet run on a phone.

Test invite codes: `KAAL-DEMO-1` (works), `KAAL-OLD-1` (expired), `KAAL-USED-1` (already claimed).

```bash
npm ci
npm run typecheck && npm run lint && npm test
npm run web
```
