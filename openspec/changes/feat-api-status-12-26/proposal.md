# Proposal

## Why

The sidebar footer shows "Passmoji v{version}", and the version an admin needs when reporting a problem is the API's, not the admin build's. When the API or its database is down, every page fails one call at a time with a different error; the admin should see one clear notice instead, and see it go away when the API is back. The API serves both through its public `GET /health`.

## What Changes

- The sidebar's "Passmoji v{version}" reads `version` from `GET /health` (`{status, version, db}`).
- A service banner at the top of every page when `GET /health` or any other call answers 503 `SERVICE_UNAVAILABLE`, or a call gets no answer (`NETWORK`). It clears once `GET /health` answers `status: "ok"` again.
- The banner and its copy are not on the design; the copy is proposed for review.

## Capabilities

### New Capabilities
- `api-status`: The API version in the sidebar, and a banner while the API is unavailable or unreachable.

### Modified Capabilities

## Impact

- Adds health DTO and mapper (with tests), `IHealthRepository`, `HealthRepository`, `ApiStatusService`, `api-status.store`, `use-api-status`, `components/common/service-banner`.
- Uses `GET /health` (public, no token): 200 `{status: "ok", version, db: "up"}`, or 503 `SERVICE_UNAVAILABLE` "The database is not answering." with `version` and `db: "down"` next to the code.
- Hooks into `admin-auth`'s `ApiBase`: an `onServiceTrouble(kind)` callback for 503 `SERVICE_UNAVAILABLE` and `NETWORK`.
- Used by `app-shell` (the version line) and `passcode-login` (the banner also shows on the sign-in page).
