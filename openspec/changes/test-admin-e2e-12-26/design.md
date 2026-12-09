# Design

## Mock API

- Copy PicLingo's `MockApi` with the Passmoji reply shape: `{success:true, data, message:"OK", timestamp}` for success (204 empty), `{success:false, error:{code, message, ...extra}, timestamp}` for failure (`failure(status, code, message, extra)`) (API sync 12-08).
- `defaultHandlers()` answers every route in `architecture.md` with state (admins, users, apps, IPs, settings) seeded from `../base-nestjs-passmoji-api/src/mock/demo-data.ts`, so a test can add a user and see it in the list.
- Tokens, secrets and passcodes in fixtures are fake but valid in shape (20 emojis from the set, `pm_sk_` + 32 hex).
- A request with no handler gets 501 and fails the test.

## Projects

- `desktop` 1280 × 800 and `phone` 390 × 844 (touch) on the production build (`vite build --mode e2e`, port 4180, `VITE_API_URL=http://api.e2e.test/api`).
- `smoke` against a demo-seeded API (`E2E_SMOKE=1`, `E2E_API_URL`, `E2E_ADMIN_EMAIL`, `E2E_ADMIN_PASSCODE`): sign in, open each page, sign out. Read-only: it changes nothing.

## Session

- `seedSession` writes `passmoji.session` into sessionStorage before the app loads, and the mock's `GET /admin/me` answers the Owner; `test.use({ sessionKind: "admin" })` answers the Admin role and `"none"` starts signed out.

## Selectors

- Roles and accessible names first, text second, `data-testid` only with a comment.

## Screenshots

- `@screens` runs in `mcr.microsoft.com/playwright` (same version as `@playwright/test`) with `page.clock` fixed; emoji grids and secret boxes are masked.

## CI

- `.github/workflows/ci.yml` from PicLingo: compile, unit, e2e in Docker, build, deploy on a version tag.
