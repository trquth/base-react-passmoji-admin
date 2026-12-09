# Tasks

## 1. Data

- [ ] 1.1 Health DTO and mapper (`{status, version, db}`, and `version` from a 503 `SERVICE_UNAVAILABLE` error) with tests; `IHealthRepository`, `HealthRepository` (`GET /health` without the token)
- [ ] 1.2 `ApiBase` `onServiceTrouble(kind)` for 503 `SERVICE_UNAVAILABLE` and `NETWORK` (with `admin-auth`'s 1.1), with tests
- [ ] 1.3 `ApiStatusService` and `api-status.store` (`version`, `trouble: "unavailable" | "offline" | null`; one check at a time, every 15 seconds while in trouble, on `online` and on `visibilitychange`), with tests using fake timers

## 2. UI

- [ ] 2.1 `use-api-status`; version line in `DashboardSidebar` ("Passmoji v{version}", "Passmoji" until known)
- [ ] 2.2 `ServiceBanner` (`role="status"`, amber, two proposed messages) at the top of `DashboardLayout` and the sign-in page

## 3. Checks and docs

- [ ] 3.1 Stop the API's database, then the API: the banner shows each message, and clears within 15 seconds once the API is back
- [ ] 3.2 Docs: add `GET /health` and the banner to `docs/ai-rules/architecture.md`, and the banner to `docs/ai-rules/design-guidelines.md` (marked as not on the design)
- [ ] 3.3 `pnpm compile && pnpm test && pnpm build`
