# Tasks

## 1. Harness

- [x] 1.1 `playwright.config.ts` (desktop, phone, smoke, `@screens` grep), `tsconfig.e2e.json`, `@playwright/test` and `@axe-core/playwright` in `package.json`, `e2e` build mode
- [x] 1.2 `e2e/support/{mock-api,test,session,axe}.ts` (success envelope with `message` from the body's own `message`, otherwise "OK"; `failure()`; `Retry-After` on a 429 with a number), `e2e/fixtures/{defaults,data}.ts` from the API's demo seed, with handlers for `GET /admin/me`, `GET /admin/me/settings`, `GET /health`, `/admin/admins`, `/admin/apps/options` and `/admin/token-log`; the Admin-role session answers 403 `ADMIN_ROLE_REQUIRED` on owner-only routes
- [x] 1.3 `scripts/e2e-docker.sh`, `pnpm e2e`, `e2e:ui`, `e2e:screens`, `e2e:smoke`; the CI e2e step and report upload

## 2. Journeys

- [x] 2.1 `auth.spec.ts`: email sign-in, guard and return-to-page, wrong passcode, paused, permanent block (429 with `retryAfterSeconds: null`), 401 sign-out toast, sign out
- [x] 2.2 `login.spec.ts`: end-user sign-in, redirect, turned-off app, phone layout
- [x] 2.3 `users.spec.ts`, `apps.spec.ts`, `security.spec.ts`, `settings.spec.ts`, `shell.spec.ts`, `feedback.spec.ts`: each requirement's scenarios, including 502 `MAIL_FAILED` and 409 "Generate a token first." on Send by email
- [x] 2.4 `admins.spec.ts`: Admin role nav and "can't open", Admin role on Users (no sent log, "Hidden", lifetime from `expiresAt`) and on Settings (`GET /admin/me/settings`, save inactivity), 403 while navigating keeps the session, add and remove an admin, wrong owner passcode
- [x] 2.5 `a11y.spec.ts`: axe on every page and every modal; `screens.spec.ts` baselines for each board

## 3. Checks and docs

- [x] 3.1 compile, unit and e2e pass on desktop and phone
- [x] 3.2 Smoke run against the demo-seeded API (needs the demo admin email and passcode: run it yourself)
- [x] 3.3 Docs: update `docs/ai-rules/architecture.md` "E2E tests" and the README
- [x] 3.4 `pnpm compile && pnpm test && pnpm build && pnpm e2e`

## 4. API contract (from the Swagger review)

- [x] 4.1 Fixtures: admin passcodes as strings, created admin without `lastSignInAt`/`you`
- [x] 4.2 `openspec/api/swagger.snapshot.json`, `pnpm api:snapshot` and the contract test
- [x] 4.3 Smoke run opens "Add admin" and the new-passcode confirm and uses the filters, then runs against the live API

## 5. Design update 12-09

- [x] 5.1 `apps.spec.ts`: platform picker journeys (default Web, All platforms, none picked, card text); `users.spec.ts`: "Token, 20 emojis"; `settings.spec.ts`: "Passcode, 20 emojis"; the mock returns one `platform`, as the API does
