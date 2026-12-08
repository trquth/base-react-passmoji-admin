# Proposal

## Why

Every screen needs the same palette, type, icons, brand art and controls, and the project has to move to the stack and layout of `base-react-piclingo-admin` before any screen is built. The current code (React 18, TanStack Query, plain CSS, `features/`) is replaced, not migrated.

## What Changes

- Scaffold the project like PicLingo Admin: pnpm 12, Node 22, React 19, Tailwind v4, shadcn (Radix), zustand, axios, react-router 7, Vitest, Playwright, `scripts/` (run, build, deploy to Cloudflare Pages, release, e2e in Docker, sync-colors).
- Remove the old `src/`, `e2e/`, `e2e-live/`, npm lockfile and configs.
- Navy Vault tokens in `ColorSchema`, IBM Plex Sans + Mono self-hosted, `AppIcons` on lucide, brand art (logo, app icon "pattern 7", brand loader, spot illustrations).
- The common `W*` components every screen uses, and the layer test.

## Capabilities

### New Capabilities
- `design-system`: Design tokens, typography, icons, brand art and the common components, on the PicLingo Admin scaffold.

### Modified Capabilities

## Impact

- Replaces the whole project skeleton; `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `.nvmrc`, tsconfigs, `vite.config.ts` (with the `/api` dev proxy), `vitest.config.ts`, `playwright.config.ts`, `components.json`, `wrangler.toml`, `scripts/`, `.github/workflows/ci.yml`.
- No API calls.
- `README.md` rewritten for pnpm and the new scripts.
