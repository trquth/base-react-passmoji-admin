# Passmoji Admin

Admin console for Passmoji (emoji-passcode sign-in). Specs live in `openspec/changes/`; project rules in `AGENTS.md` and `docs/ai-rules/`.

> **Being rebuilt.** The scaffold (pnpm 12, React 19, Vite 7, Tailwind v4 packages, shadcn config) follows `base-react-piclingo-admin`. Screens arrive one OpenSpec change at a time, starting with `feat-design-system-12-26`; for now the app shows a placeholder page.

## Run

Needs Node from `.nvmrc` and pnpm 12.

```
pnpm install
pnpm start           # http://localhost:5173 (dev mode); `pnpm run-prod` uses prod mode
pnpm compile         # typecheck
pnpm test            # vitest
pnpm build           # typecheck + tests + production build into dist/
pnpm preview         # build, then serve dist/ on :4173
pnpm manage          # interactive menu for the scripts above
```

Environment: `.env` holds the defaults (`VITE_ENV`, `VITE_APP_NAME`, `VITE_API_URL=/api`); override per mode in `.env.dev.local` / `.env.prod.local` (git-ignored).

## Backend

The app calls the Passmoji API (`../base-nestjs-passmoji-api`) under `/api`. The dev server proxies `/api` to `http://localhost:3000`; set `VITE_API_PROXY` to use another address. There are no mock repositories: run the API to use the app.

```
cp .env.example .env   # in ../base-nestjs-passmoji-api: set DATABASE_URL and JWT_SECRET, keep SEED_DEMO=true
pnpm start:dev         # http://localhost:3000/api
```

Demo Owner (from `SEED_DEMO`): `admin@example.com` with `🚀🍉🔑🌙🐢🎈🌻🍎⚓🔔🍒🌈🐶🧊🎵🍋🌵⭐🚲🍄`. Without demo data, make the first owner with `pnpm db:create-admin --name <name> --email <email>` in the API, which prints the passcode once.

- Production: add the admin's origin to the API's `CORS_ORIGINS`, or serve the admin and `/api` from one origin (reverse proxy).

## Deploy (Cloudflare Pages)

`pnpm deploy` (production, branch `main`) and `pnpm deploy-dev` (preview branch `dev`) publish `dist/` with Wrangler. `pnpm release` bumps the version and pushes a `v*` tag; CI (`.github/workflows/ci.yml`) then typechecks, tests, builds and deploys, and posts to Telegram. Repository secrets: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, and optionally `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`.

Structure and conventions: `docs/ai-rules/architecture.md`.
