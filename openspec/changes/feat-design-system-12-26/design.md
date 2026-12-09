# Design

## Context

- The folder held a working admin built from the earlier `*-11-26` specs on another stack (React 18, TanStack Query, CSS variables, `features/`). It is gone; git history keeps it (`chore: snapshot before spec rewrite`).
- `../base-react-piclingo-admin` is the reference for stack, scripts, folder layout, coding rules and the e2e harness.
- The design canvas pages Color, Fonts and Icons each let a person compare options and pick one. The picked option is the one the other pages use: **Navy Vault**, **IBM Plex**, and the **Digital "7" (1-2-3-6-9)** app icon. This change builds only the picked option.

## Goals / Non-Goals

**Goals:**
- A project that builds, tests and deploys like PicLingo Admin, with Passmoji's palette, fonts and brand.
- Every token, font size, radius and shadow in the boards reachable through `ColorSchema`, `AppTypography` and `app-styles.ts`.

**Non-Goals:**
- Dark mode, switching palettes or fonts, the Color and Fonts boards' "Use this…" and "Copy as CSS" tools, the Icons board's copy-SVG buttons, the Archive page.
- Illustrations marked "Planned" on the Icons board, until a screen shows them.

## Decisions

- **Copy, then rename.** PicLingo's configs and `scripts/` copied, `piclingo` renamed to `passmoji` (Pages project `passmoji-admin`). Playwright and its Docker script are left out until `test-admin-e2e`.
  - *Alternative:* `pnpm create vite` and add pieces, which drifts from the reference in small ways.
- **`VITE_API_URL` defaults to `/api`**, and `vite.config.ts` proxies `/api` to `VITE_API_PROXY` (default `http://localhost:3000`), so development needs no CORS set-up. The API does send CORS headers for the origins in its `CORS_ORIGINS` (and exposes `Retry-After` once its pending change `fix-http-contract-cors-headers-12-26` lands), so production can either set `VITE_API_URL` to the API's own address and add the admin's origin to `CORS_ORIGINS`, or keep `/api` on the same origin through a Pages Function in `functions/api/[[path]].ts` forwarding to `API_ORIGIN`. The README documents both.
  - *Alternative:* same-origin only, which adds a hop for every call.
- **Self-hosted Plex** (woff2 for 400/500/600/700 and mono 400/500, Latin + Latin Extended + Vietnamese), so nothing loads from Google. The boards load Plex from Google Fonts only because they are canvas pages.
- **Extra colours become tokens.** The boards use about a dozen colours outside the Color board's list (input border, sidebar text, table head, skeleton shimmer…); each gets a named token so components never hold hex.
- **Icons board flags are not authoritative.** It marks Users, Grid, Shield-check, Log-out and Sliders as "Planned" and does not list Eye / Eye-off, yet the sidebar and the passcode field draw them. `AppIcons` covers every icon a screen board draws.
- **Brand art as React SVG components** taken from the Icons and Loading boards, not PNGs, so they take tokens.
- **Loading primitives live here**, not in `feedback-ui`: the spinner, progress bar and skeleton are used by buttons and tables before any modal exists. `feedback-ui` composes them.

## Risks / Trade-offs

- **[Common components are specified here before the screens that use them]** → each later change checks its boards against this list and amends it if a control is missing.
- **[pnpm 12 not installed]** → README explains `npm install -g pnpm@12` and the Corepack error, as PicLingo does.
