# Proposal

## Why

Each screen's flows (add, show once, confirm, toast, empty states, sign-out on 401) need a browser suite that runs without a live API, on desktop and phone, with accessibility checks, plus a read-only smoke run against a real API.

## What Changes

- Playwright harness copied from PicLingo Admin (moved here from `feat-design-system`): `MockApi` fixture answering in the API's success envelope and seeding the two demo admins, signed-in sessions, desktop and phone projects, axe, `@screens` baselines in Docker, `smoke` project.
- One spec file per capability, including email sign-in, the Admin role, and adding and removing admins; the smoke run needs the admin's email as well as the passcode.
- Adds the CI e2e step and the Playwright dependencies.
- API sync (2026-12-09): the mock's envelope `message` copies the body's own `message` (otherwise "OK"); new journeys cover the Admin role on Users and Settings, 403 navigation, 502 `MAIL_FAILED`, 409 "Generate a token first." and a permanent block (429 with `retryAfterSeconds: null`); `GET /health` and `GET /admin/me/settings` get handlers.

## Capabilities

### New Capabilities
- `admin-e2e`: The browser test suite: mocked API, projects, sessions, selectors, screenshots, smoke runs and CI.

### Modified Capabilities

## Impact

- Adds `e2e/support/*`, `e2e/fixtures/*` (data from the API's demo seed, typed with the app's DTOs), `e2e/specs/*.spec.ts`, `e2e/smoke/*`, `playwright.config.ts`, `tsconfig.e2e.json`.
- Each feature change adds its own e2e cases to its spec file as it lands; this change sets up the harness and the shared journeys.
