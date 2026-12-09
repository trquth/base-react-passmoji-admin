# Proposal

## Why

The design lets more than one person run Passmoji Admin: each admin signs in with their email and their own passcode, and has a role (Owner or Admin). Boards "Settings · every view" 4 to 7 and "Login · 6 · Admin sign-in". The API serves all of it (admin accounts with roles, email sign-in, `GET /admin/me`); nothing here is blocked.

## What Changes

- Settings › Admins card: list, role legend, Add admin (details, confirm with your passcode, passcode shown once, send by email), Remove admin.
- Role limits: an Admin-role account sees Users and a reduced Settings (only its own Admin account card, see `admin-settings`); Apps and Security show a "can't open" state.
- The signed-in admin's name and role from `GET /admin/me`; admin sign-in with email is in `admin-auth`.

## Capabilities

### New Capabilities
- `admin-accounts`: Several admins with Owner or Admin roles, each with their own passcode.

### Modified Capabilities

## Impact

- Adds admin DTOs, mappers, `IAdminRepository`, `AdminRepository`, `AdminService`, `use-admins`, `use-current-admin`, `pages/settings/Admin*`, the "can't open" state.
- Uses (all under `/api`; Owner only unless marked):
  - `GET /admin/me` → `{id, name, email, role}` (both roles)
  - `GET /admin/admins` → `[{id, name, email, role, lastSignInAt, you}]`
  - `POST /admin/admins` `{name, email, role, ownerPasscode}` → `{admin, passcode}`
  - `POST /admin/admins/:id/passcode/send` → `{message}`
  - `DELETE /admin/admins/:id` `{ownerPasscode}` (204)
  - `403 ADMIN_ROLE_REQUIRED` "Only the owner can open this part of Passmoji Admin." for an Admin-role account calling `/admin/apps*` (except `/admin/apps/options`), `/admin/security/*`, `GET /admin/settings`, `PUT /admin/settings/tokens`, `PUT /admin/settings/auto-block`, `/admin/admins*` or `/admin/token-log`
  - Passcodes come back as one string (`POST /admin/admins`, `POST /admin/settings/admin-passcode`), user tokens as an array of 20 emojis (`POST /admin/users/:id/tokens`); the admin normalises both in one place.
- Touches `app-shell` (name, nav by role), `admin-auth` (email on sign-in, `ADMIN_ROLE_REQUIRED`) and `passcode-login` (email sent).

- Additions the boards do not draw: the "You can't open this page" state and "Sending passcode…".
