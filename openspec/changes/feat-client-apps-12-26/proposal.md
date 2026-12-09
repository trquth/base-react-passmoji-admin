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
- Open item for the API: its redirect check accepts `javascript://` and `file:///`; the admin refuses them on its side.

## Design sync (12-08)

Every Apps board (1 to 9) was compared with this spec: copy, cards, modals and toasts already match. Added: the Apps board's copy-failure toast "Could not copy.". API sync: the page and every `/admin/apps` route except `/options` are owner-only; the API also limits the name to 60 characters and checks the platform.
