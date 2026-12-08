# Proposal

## Why

The design lets more than one person run Passmoji Admin: each admin signs in with their email and their own passcode, and has a role (Owner or Admin). Boards "Settings · every view" 4 to 7 and "Login · 6 · Admin sign-in". **The API has one shared admin passcode and no admin accounts, so this whole change is Blocked on API.** It is specified now so the API team can build to it and the admin can follow without redesign.

## What Changes

- Settings › Admins card: list, role legend, Add admin (details, confirm with your passcode, passcode shown once, send by email), Remove admin.
- Role limits: an Admin sees only Users.
- Admin sign-in with email and passcode; the signed-in admin's name in the sidebar.

## Capabilities

### New Capabilities
- `admin-accounts`: Several admins with Owner or Admin roles, each with their own passcode.

### Modified Capabilities

## Impact

- Adds admin DTOs, mappers, `IAdminRepository`, `AdminRepository`, `AdminService`, `use-admins`, `use-current-admin`, `pages/settings/Admin*`.
- **API needed** (proposed; the API team decides the final shape):
  - `GET /auth/me` → `{id, name, email, role}`
  - `POST /auth/admin/signin` `{email, passcode}`
  - `GET /admin/admins` → `[{id, name, email, role, lastSignInAt}]`
  - `POST /admin/admins` `{name, email, role, confirmPasscode}` → `{admin, passcode}`
  - `POST /admin/admins/:id/passcode/send` `{channel:"email"}`
  - `DELETE /admin/admins/:id` `{confirmPasscode}`
  - `403 FORBIDDEN` for an Admin calling Apps, Security or Settings routes
- Touches `app-shell` (name, nav by role) and `passcode-login` (email sent); those specs already say what changes when this lands.
