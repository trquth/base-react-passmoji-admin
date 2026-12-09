# Tasks

## 1. Data

- [x] 1.1 DTOs, mappers (with tests; the token arrives as a `string[]` of 20 emojis, see `admin-accounts` 1.3), `IUserRepository` (`list`, `create` without `sendToken`, `issueToken` with no body, `sendToken`, `revokeToken`, `sentLog`), `UserRepository`
- [x] 1.2 `UserService`: `validateNewUser` (messages in the design's order), masked token per user from the sent log, expiry text, lifetime text from `expiresAt` (15 minutes, 1 hour, 24 hours), with tests

## 2. UI

- [x] 2.1 `use-users` (server filter and counts, search debounced 250 ms; app chips and checkboxes from `GET /admin/apps/options`; skip `GET /admin/token-log` for the Admin role and show "Hidden", Blocked on API), `use-user-actions` (add then generate in two calls)
- [x] 2.2 `UsersPage`, `UsersToolbar`, `UsersTable` (avatar, app chips, token, expires with the clock icon from `soon`, status, actions; revoked row shows the masked token with no note; masked token 18px / letter-spacing 2, 16px in the revoke dialog; tinted count pill on the active filter)
- [x] 2.3 `AddUserModal`, `UserTokenModal` (once, replaced note, Copy, Send by email; 409 "Generate a token first." and 502 `MAIL_FAILED` keep it open), `RevokeTokenModal` (409 "This user has no active token." → error toast and reload)
- [x] 2.4 Empty (with the `nousers` illustration) and no-results states, skeleton rows, load error with Retry

## 3. Checks and docs

- [ ] 3.1 Compare with Users boards 1 to 8 at 1280px and 390px against the demo-seeded API, as an Owner and as an Admin-role account
- [x] 3.2 Confirm no token reaches storage, stores or the URL (DevTools Application tab)
- [x] 3.3 Docs: update `docs/ai-rules/architecture.md` if the routes or shapes differ
- [x] 3.4 `pnpm compile && pnpm test && pnpm build`
