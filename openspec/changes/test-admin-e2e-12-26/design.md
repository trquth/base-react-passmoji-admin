# Design

## Mock API

- Copy PicLingo's `MockApi` and change the reply shape: raw bodies for success, `{success:false, error:{code, message, ...extra}, timestamp}` for failure (`failure(status, code, message, extra)`).
- `defaultHandlers()` answers every route in `architecture.md` with state (users, apps, IPs, settings) seeded from `../base-nestjs-passmoji-api/src/mock/demo-data.ts`, so a test can add a user and see it in the list.
- Tokens, secrets and passcodes in fixtures are fake but valid in shape (20 emojis from the set, `pm_sk_` + 32 hex).
- A request with no handler gets 501 and fails the test.

## Projects

- `desktop` 1280 × 800 and `phone` 390 × 844 (touch) on the production build (`vite build --mode e2e`, port 4180, `VITE_API_URL=http://api.e2e.test/api`).
- `smoke` against a demo-seeded API (`E2E_SMOKE=1`, `E2E_API_URL`, `E2E_ADMIN_PASSCODE`): sign in, open each page, sign out. Read-only: it changes nothing.

## Session

- `seedSession` writes `passmoji.session` into sessionStorage before the app loads; `test.use({ sessionKind: "none" })` starts signed out.

## Selectors

- Roles and accessible names first, text second, `data-testid` only with a comment.

## Screenshots

- `@screens` runs in `mcr.microsoft.com/playwright` (same version as `@playwright/test`) with `page.clock` fixed; emoji grids and secret boxes are masked.

## CI

- `.github/workflows/ci.yml` from PicLingo: compile, unit, e2e in Docker, build, deploy on a version tag.
