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

- Adds the `nousers` illustration to `SpotIllustrations` (copied from the Icons board), user and token DTOs, mappers (with tests), `IUserRepository`, `UserRepository`, `UserService` (validators, masks from the sent log), `use-users`, `use-user-actions`, `pages/users/*`.
- Uses `GET /admin/users`, `POST /admin/users`, `POST /admin/users/:id/tokens`, `POST /admin/users/:id/tokens/send`, `DELETE /admin/users/:id/tokens/active`, `GET /admin/token-log`, `GET /admin/apps/options` (app chips and checkboxes; both roles). It does not call `GET /admin/settings` (owner-only): the "expires after …" text comes from the generate answer's `expiresAt`.
- Adding a user with a token is two calls, `POST /admin/users` without `sendToken` and then `POST /admin/users/:id/tokens`, because `sendToken` makes the API email the token at once and drop the held code, so "Send by email" in the token modal would fail.
- The clock icon follows the API's `soon` flag (10 minutes or less left; pending API change `fix-user-management-token-expiry-12-26`).
- Depends on `feedback-ui`, `app-shell`, `admin-auth`, `admin-accounts` (the role, to skip the sent log).
- **Blocked on API**: the masked token for Admin-role sessions (`GET /admin/token-log` is owner-only); those sessions show "Hidden" for active tokens.
