# Proposal

## Why

The design lets more than one person run Passmoji Admin: each admin signs in with their email and their own passcode, and has a role (Owner or Admin). Boards "Settings · every view" 4 to 7 and "Login · 6 · Admin sign-in". The API now serves all of it (API sync 12-08: admin accounts with roles, email sign-in, `GET /admin/me`).

## What Changes

- Settings › Admins card: list, role legend, Add admin (details, confirm with your passcode, passcode shown once, send by email), Remove admin.
- Role limits: an Admin sees only Users.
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
  - `403 ADMIN_ROLE_REQUIRED` for an Admin calling Apps, Security or Settings routes
- Touches `app-shell` (name, nav by role), `admin-auth` (email on sign-in, `ADMIN_ROLE_REQUIRED`) and `passcode-login` (email sent).

## Design sync (12-08)

Settings boards 4 to 7 were compared with this spec: copy matches. Added from the boards: the red alerts in these modals, the avatar and badge colours by role, the table's exact values and the selected role card. API sync: the API shipped admin accounts on 12-08, so every **Blocked on API** mark is gone, the endpoints above replace the proposed ones (`/admin/me` instead of `/auth/me`, `ownerPasscode` instead of `confirmPasscode`, `ADMIN_ROLE_REQUIRED` instead of `FORBIDDEN`), and the API's error messages are specified.
