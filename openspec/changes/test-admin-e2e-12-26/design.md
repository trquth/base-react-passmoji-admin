# Design

## Mock API

- Copy PicLingo's `MockApi` with the Passmoji reply shape: `{success:true, data, message, timestamp}` for success, where `message` copies the body's own `message` when it has one (for example "Token settings saved.") and is "OK" otherwise, as the API's envelope does; 204 has no body. Failures are `{success:false, error:{code, message, ...extra}, timestamp}` (`failure(status, code, message, extra)`), and a 429 with a numeric `retryAfterSeconds` also sets `Retry-After`.
- `defaultHandlers()` answers every route in `architecture.md` with state (admins, users, apps, IPs, settings) seeded from `../base-nestjs-passmoji-api/src/mock/demo-data.ts`, so a test can add a user and see it in the list.
- Tokens, secrets and passcodes in fixtures are fake but valid in shape (20 emojis from the set, `pm_sk_` + 32 hex).
- A request with no handler gets 501 and fails the test.

## Projects

- `desktop` 1280 × 800 and `phone` 390 × 844 (touch) on the production build (`vite build --mode e2e`, port 4180, `VITE_API_URL=http://api.e2e.test/api`).
- `smoke` against a demo-seeded API (`E2E_SMOKE=1`, `E2E_API_URL`, `E2E_ADMIN_EMAIL`, `E2E_ADMIN_PASSCODE`): sign in, open each page, sign out. Read-only: it changes nothing.

## Session

- `seedSession` writes `passmoji.session` into sessionStorage before the app loads, and the mock's `GET /admin/me` answers the Owner; `test.use({ sessionKind: "admin" })` answers the Admin role (the mock then answers 403 `ADMIN_ROLE_REQUIRED` "Only the owner can open this part of Passmoji Admin." on every owner-only route, as the API does) and `"none"` starts signed out.

## Selectors

- Roles and accessible names first, text second, `data-testid` only with a comment.

## Screenshots

- `@screens` runs in `mcr.microsoft.com/playwright` (same version as `@playwright/test`) with `page.clock` fixed; emoji grids and secret boxes are masked.

## CI

- `.github/workflows/ci.yml` (added by `feat-design-system` without the e2e step): this change adds the "E2E tests" step (`./scripts/e2e-docker.sh`) and the report upload between unit tests and build, as in PicLingo's.
- `@playwright/test`, `@axe-core/playwright` and `vite`'s `e2e` mode are added to `package.json` here, not in `feat-design-system`.
