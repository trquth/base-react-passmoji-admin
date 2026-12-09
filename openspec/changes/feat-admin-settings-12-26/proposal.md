# Proposal

## Why

Admins choose how long tokens last, how auto-blocking works and when their own session ends, and can replace the admin passcode. Boards "Settings · every view" 1 to 3.

## What Changes

- Settings page with the cards Tokens, Auto-block rules and Admin account, each saving on its own; "Make a new admin passcode" with confirm and the passcode shown once.

## Capabilities

### New Capabilities
- `admin-settings`: Token lifetime, auto-block rules, sign-out after inactivity, and a new admin passcode.

### Modified Capabilities

## Impact

- Adds settings DTOs, mappers (with tests), `ISettingsRepository`, `SettingsRepository`, `SettingsService`, `use-settings`, `use-settings-draft`, `use-admin-passcode`, `pages/settings/*`.
- Uses `GET /admin/settings`, `PUT /admin/settings/tokens`, `PUT /admin/settings/auto-block`, `PUT /admin/settings/session`, `POST /admin/settings/admin-passcode`.
- The Admins card is `admin-accounts`.

## Design sync (12-08)

Settings boards 1 to 3 were compared with this spec: cards, options, confirm and the passcode shown once already match. Added: the passcode copy-failure toast; the disabled-until-changed Save is kept as an addition (the boards always show it enabled). API sync: Settings is owner-only, the auto-block and session saves are named, and "Sign out after inactivity" is each admin's own value.
