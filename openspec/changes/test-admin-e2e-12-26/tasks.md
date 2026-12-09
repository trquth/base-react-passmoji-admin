# Tasks

## 1. Harness

- [ ] 1.1 `playwright.config.ts` (desktop, phone, smoke, `@screens` grep), `tsconfig.e2e.json`
- [ ] 1.2 `e2e/support/{mock-api,test,session,axe}.ts`, `e2e/fixtures/{defaults,data}.ts` from the API's demo seed
- [ ] 1.3 `scripts/e2e-docker.sh`, `pnpm e2e`, `e2e:ui`, `e2e:screens`, `e2e:smoke`

## 2. Journeys

- [ ] 2.1 `auth.spec.ts`: email sign-in, guard and return-to-page, wrong passcode, paused, 401 sign-out toast, sign out
- [ ] 2.2 `login.spec.ts`: end-user sign-in, redirect, turned-off app, phone layout
- [ ] 2.3 `users.spec.ts`, `apps.spec.ts`, `security.spec.ts`, `settings.spec.ts`: each requirement's scenarios
- [ ] 2.4 `a11y.spec.ts`: axe on every page and every modal; `screens.spec.ts` baselines for each board

## 3. Checks and docs

- [ ] 3.1 compile, unit and e2e pass on desktop and phone
- [ ] 3.2 Smoke run against the demo-seeded API (needs the demo admin email and passcode: run it yourself)
- [ ] 3.3 Update `architecture.md` "E2E tests" and the README

## 4. Design sync (12-08)

- [ ] 4.1 Mock replies in the success envelope; `GET /admin/me` and `/admin/admins` handlers with the demo admins
- [ ] 4.2 `admins.spec.ts`: Admin role nav and "can't open", add and remove an admin, wrong owner passcode
