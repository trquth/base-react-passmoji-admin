# Design

## Context

- The folder holds a working admin built from the earlier `*-11-26` specs on another stack (React 18, TanStack Query, CSS variables, `features/`). Those specs were replaced by this set; the code is in the first git commit (`chore: snapshot before spec rewrite`).
- `../base-react-piclingo-admin` is the reference for stack, scripts, folder layout, coding rules and the e2e harness.

## Goals / Non-Goals

**Goals:**
- A project that builds, tests and deploys exactly like PicLingo Admin, with Passmoji's palette, fonts and brand.
- Every token, font size, radius and shadow in the design reachable through `ColorSchema`, `AppTypography` and `app-styles.ts`.

**Non-Goals:**
- Porting old components one by one. Old files are reference only.
- Dark mode, palette switching (the Color page's other five palettes), the Archive icons.

## Decisions

- **Copy, then rename.** Copy PicLingo's configs and `scripts/` and rename `piclingo` to `passmoji` (Pages project `passmoji-admin`, URLs `passmoji-admin.pages.dev` and `dev.passmoji-admin.pages.dev`).
  - *Alternative:* `pnpm create vite` and add pieces, which drifts from the reference in small ways.
- **`VITE_API_URL` defaults to `/api`**, and `vite.config.ts` proxies `/api` to `VITE_API_PROXY` (default `http://localhost:3000`), because the API sends no CORS headers. Production needs `/api` on the same origin: a Pages Function in `functions/api/[[path]].ts` forwarding to `API_ORIGIN`, documented in the README.
  - *Alternative:* turn on CORS in the API, which belongs to the API team.
- **Self-hosted Plex** (woff2 for 400/500/600/700 and mono 400/500, Latin + Latin Extended + Vietnamese), like PicLingo's fonts, so nothing loads from Google.
- **Extra greys become tokens.** The boards use about a dozen colours outside the Color page's list (input border, sidebar text, table head…); each gets a named token so components never hold hex.
- **Brand art as React SVG components** copied from the Icons board, not PNGs, so they take tokens.

## Risks / Trade-offs

- **[The old code goes away before the new screens exist]** → the git snapshot keeps it; each later change rebuilds one screen.
- **[pnpm 12 not installed]** → README explains `npm install -g pnpm@12` and the Corepack error, as PicLingo does.
