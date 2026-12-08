# Passmoji Admin

Admin console for Passmoji (emoji-token sign-in). Specs live in `openspec/changes/`; project rules in `AGENTS.md` and `docs/ai-rules/`.

> **Being rebuilt.** The specs were rewritten (12-26) for the stack and layout of `base-react-piclingo-admin` (pnpm 12, React 19, Tailwind v4, shadcn). The first change, `feat-design-system-12-26`, replaces the code below and this README. Until then the commands below run the previous build (npm, React 18).

```
npm install
npm run dev          # http://localhost:5173, talks to the Passmoji API
npm test             # vitest (component + unit)
npm run e2e          # Playwright + axe on the mock (uses local Chrome)
npm run e2e:live     # Playwright against a running API (see below)
npm run build        # typecheck + production build
```

## Backend

By default the app calls the Passmoji API (`base-nestjs-passmoji-api`) under `/api`. The dev server proxies
`/api` to `http://localhost:3000`; set `VITE_API_PROXY` to use another address.

Start the API with demo data that matches this admin:

```
SEED_DEMO=true JWT_SECRET=<32+ chars> ADMIN_PASSCODE=<20 emojis> PORT=3000 pnpm start
```

Demo admin passcode: `🚀🍉🔑🌙🐢🎈🌻🍎⚓🔔🍒🌈🐶🧊🎵🍋🌵⭐🚲🍄`

No API? Run on the in-memory mock instead: `VITE_USE_MOCK=1 npm run dev` (data resets on reload).

- Admin sign-in: `/login`. End-user sign-in for an app: `/login?app=<clientId>`, for example `pm_lexigram990_2c8e04` from the demo data.
- Live tests: `API_URL=http://localhost:3000 npm run e2e:live` (needs the demo-seeded API; it changes and restores some settings and leaves a few test users and IPs behind).
- Production: the API does not enable CORS, so serve the admin and `/api` from one origin (reverse proxy) or enable CORS on the API.
- Structure and conventions: `docs/ai-rules/architecture.md`.
