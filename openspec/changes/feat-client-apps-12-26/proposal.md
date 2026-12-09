# Proposal

## Why

Admins decide which apps accept Passmoji sign-in and manage each app's client ID, secret and redirect address. Boards "Apps · every view" 1 to 9.

## What Changes

- "Supported apps" page: summary line, app cards, Add app, secret shown once, New secret, turn sign-in off and on, Remove, Copy Client ID, empty state.

## Capabilities

### New Capabilities
- `client-apps`: List, add, switch on and off, rotate the secret of, and remove the apps that use Passmoji sign-in.

### Modified Capabilities

## Impact

- Adds app DTOs, mappers (with tests), `IAppRepository`, `AppRepository`, `AppService` (`validateNewApp`, `validateRedirect`, summary), `use-apps`, `use-app-actions`, `pages/apps/*`.
- Uses `GET /admin/apps`, `POST /admin/apps`, `PATCH /admin/apps/:id`, `DELETE /admin/apps/:id`, `POST /admin/apps/:id/secret`.
- Design update (12-09): an app can have several platforms (a multi-select with "All platforms"). The API stores one `platform` per app, so this is **Blocked on API**: the page sends the first picked platform and shows what the API returns.
- API limits: the page and every `/admin/apps` route except `/options` are owner-only; the API also limits the name to 60 characters ("Use 60 characters or fewer." in `details`, pending API change `fix-app-registration-name-length-12-26`) and checks the platform. A toggle, new secret or remove on an app that is gone answers 404 `NOT_FOUND` "App not found."
- Open item for the API: its redirect check accepts `javascript://` and `file:///`; the admin refuses them on its side (the board's own check lets them through).
