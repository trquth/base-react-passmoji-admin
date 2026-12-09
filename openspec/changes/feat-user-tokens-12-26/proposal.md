# Proposal

## Why

The admin's main job: add people, give each a sign-in token, and revoke a token at any time. Boards "Users · every view" 1 to 8.

## What Changes

- Users page: search, "Filter by token" with counts, the table, Add user, Generate / New token shown once, Send by email, Revoke, empty and no-results states.

## Capabilities

### New Capabilities
- `user-tokens`: List, search and filter users; add a user; generate, show once, send and revoke tokens.

### Modified Capabilities

## Impact

- Adds user and token DTOs, mappers (with tests), `IUserRepository`, `UserRepository`, `UserService` (validators, masks from the sent log), `use-users`, `use-user-actions`, `pages/users/*`.
- Uses `GET /admin/users`, `POST /admin/users`, `POST /admin/users/:id/tokens`, `POST /admin/users/:id/tokens/send`, `DELETE /admin/users/:id/tokens/active`, `GET /admin/token-log`, `GET /admin/apps/options` (app chips and checkboxes; both roles), `GET /admin/settings` (lifetime text).
- Depends on `feedback-ui`, `app-shell`, `admin-auth`.

## Design sync (12-08)

Every Users board (1 to 8) was compared with this spec: copy, columns, modals and toasts already match. Added: the revoked row's token cell, the masked token sizes, the tinted filter count pills and the copy toasts; "No users yet" is recorded as an addition. API sync: app names now come from `GET /admin/apps/options`, which Admin-role sessions may call; `GET /admin/token-log` is owner-only, so Admin-role sessions show "Hidden" for active tokens (**Blocked on API** until the user list carries the mask).
