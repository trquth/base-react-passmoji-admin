# Proposal

## Why

Owners choose how long tokens last and how auto-blocking works. Every admin, whatever the role, chooses when their own session ends and can replace their own admin passcode. Boards "Settings · every view" 1 to 3.

## What Changes

- Settings page for Owners with the cards Tokens, Auto-block rules and Admin account, each saving on its own; "Make a new admin passcode" with confirm and the passcode shown once.
- A reduced Settings page for the Admin role: only the Admin account card ("Sign out after inactivity" and "Make a new admin passcode").
- No "Token format" row: tokens always have one format, so there is nothing to set.

## Capabilities

### New Capabilities
- `admin-settings`: Token lifetime, auto-block rules, sign-out after inactivity, and a new admin passcode.

### Modified Capabilities

## Impact

- Adds settings DTOs, mappers (with tests), `ISettingsRepository`, `SettingsRepository`, `SettingsService`, `use-settings`, `use-own-settings`, `use-settings-draft`, `use-admin-passcode`, `pages/settings/*`.
- Owner uses `GET /admin/settings`, `PUT /admin/settings/tokens`, `PUT /admin/settings/auto-block`. The Admin role reads its own value from `GET /admin/me/settings` (the Owner reads `sessionInactivity` from `GET /admin/settings`). Both roles use `PUT /admin/settings/session` and `POST /admin/settings/admin-passcode`.
- Depends on the pending API changes `fix-admin-settings-own-account-12-26` (opens the session and passcode routes to the Admin role, adds `GET /admin/me/settings`) and `fix-admin-settings-token-format-12-26` (no token format).
- The Admins card is `admin-accounts`. The role comes from `GET /admin/me`.
- Kept as an addition: Save is disabled until the card has changes (the boards always show it enabled).
- Differs from the board on purpose: no "Token format" row (tell the designer); the Admin role's page and its header sentence are not drawn, and that sentence is proposed copy.
