# Tasks

## 1. Data

- [ ] 1.1 DTOs, mappers (with tests), `IUserRepository` (`list`, `create`, `issueToken`, `sendToken`, `revokeToken`, `sentLog`), `UserRepository`
- [ ] 1.2 `UserService`: `validateNewUser` (messages in the design's order), masked token per user from the sent log, expiry text, with tests

## 2. UI

- [ ] 2.1 `use-users` (server filter and counts, search debounced 250 ms), `use-user-actions`
- [ ] 2.2 `UsersPage`, `UsersToolbar`, `UsersTable` (avatar, app chips, token, expires, status, actions)
- [ ] 2.3 `AddUserModal`, `UserTokenModal` (once, replaced note, Copy, Send by email), `RevokeTokenModal`
- [ ] 2.4 Empty and no-results states, skeleton rows, load error with Retry

## 3. Checks and docs

- [ ] 3.1 Compare with Users boards 1 to 8 at 1280px and 390px against the demo-seeded API
- [ ] 3.2 Confirm no token reaches storage, stores or the URL (DevTools Application tab)
- [ ] 3.3 Update `architecture.md` if the routes or shapes differ

## 4. Design sync (12-08)

- [ ] 4.1 Revoked row shows the masked token with no note; masked token 18px / letter-spacing 2 (16px in the revoke dialog)
- [ ] 4.2 Tinted count pill on the active filter
- [ ] 4.3 App chips and checkboxes from `GET /admin/apps/options`
- [ ] 4.4 Skip `GET /admin/token-log` for the Admin role and show "Hidden" (Blocked on API)
