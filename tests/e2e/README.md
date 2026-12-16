# Web walkthrough

Drives the exported web build through the first slice in a phone-sized Chromium window.
It is not part of `npm test` or CI because Playwright is not a project dependency.

```bash
npx expo export --platform web
node tests/e2e/serve.js "$PWD/dist" &      # serves on http://localhost:8123
node tests/e2e/web-walkthrough.js "$PWD/docs/evidence/first-slice"   # needs `playwright` resolvable
```

A pass here proves the web build in desktop Chromium only. It is not evidence for iOS, Android,
VoiceOver, TalkBack, haptics or touch timing.
