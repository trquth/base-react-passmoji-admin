# Proposal

## Why

Every screen needs the same palette, type, icons, brand art, loading states and controls. The design canvas defines them on four boards: Color, Fonts, Icons and Loading & Modals. The project also had to move to the stack and layout of `base-react-piclingo-admin` before any screen is built. The old code (React 18, TanStack Query, plain CSS, `features/`) was replaced, not migrated.

## What Changes

- Scaffold like PicLingo Admin: pnpm 12, Node 22, React 19, Tailwind v4, shadcn (Radix), zustand, axios, react-router 7, Vitest, `scripts/` (run, build, deploy to Cloudflare Pages, release, sync-colors), CI on version tags. **Done** in commit `518446f`. Playwright, `e2e-docker.sh` and the CI e2e step move to `test-admin-e2e`.
- Navy Vault tokens in `ColorSchema` (the Color board's chosen palette), IBM Plex Sans + Mono self-hosted (the Fonts board's chosen pairing), `AppIcons` on lucide, brand art (logo, app icon "pattern 7", five illustrations).
- Loading primitives from the Loading board: `BrandLoader`, `WSpinner`, `WProgress`, `WSkeleton`.
- The common `W*` controls every screen uses, `EmojiCodeUtil` (the API's emoji rules), and the layer test.
- A dev-only `/_components` page to compare each component with its board.

Not built: the other five palettes, the "Use this palette" and "Copy as CSS variables" tools on the Color board, the other font pairings and "Use this pairing", the "copy SVG" buttons on the Icons board, the Archive page.

## Capabilities

### New Capabilities
- `design-system`: Design tokens, typography, icons, brand art, loading primitives and the common components, on the PicLingo Admin scaffold.

### Modified Capabilities

## Impact

- Replaces the project skeleton: `package.json`, `pnpm-workspace.yaml`, `.nvmrc`, tsconfigs, `vite.config.ts` (with the `/api` dev proxy), `vitest.config.ts`, `components.json`, `wrangler.toml`, `scripts/`, `.github/workflows/ci.yml`.
- No API calls. `EmojiCodeUtil` mirrors `src/common/auth/emoji.ts` in `../base-nestjs-passmoji-api`.
- `README.md` rewritten for pnpm and the new scripts (done with the scaffold).
- `docs/ai-rules/design-guidelines.md` gains the two skeleton colours and the loading primitives.
