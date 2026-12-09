# Tasks

## 1. Data

- [x] 1.1 DTOs, mappers (with tests), `IAdminRepository` (`me`, `list`, `add`, `sendPasscode`, `remove`), `AdminRepository`, `AdminService` (`validateNewAdmin` in the design's order, last sign-in text) with tests
- [x] 1.2 `GET /admin/me` after sign-in and on restore; `auth.store` keeps `{id, name, email, role}`
- [x] 1.3 `EmojiCodeUtil.toCells(code: string | string[])` used by every mapper that receives a one-time code (admin passcode as a string, user token as `string[20]`), with tests for both shapes and VS16 emojis

## 2. UI

- [x] 2.1 `AdminsCard` (table, legend, "+ Add admin") with anchor `#admins`
- [x] 2.2 `AddAdminModal` (3 steps, red alerts), `RemoveAdminModal`
- [x] 2.3 Nav and routes by role (Admin role: Users and Settings); "You can't open this page" state, also on 403 `ADMIN_ROLE_REQUIRED`
- [x] 2.4 Name and initial in the sidebar from `GET /admin/me`

## 3. Checks

- [ ] 3.1 Compare with Settings boards 4 to 7 and Login board 6 at 1280px and 390px against the API
- [x] 3.2 Sign in as an Admin-role account: Users and Settings show, Settings has only the Admin account card, and `/apps` shows the "can't open" state

## 4. Design and API sync (2026-12-08)

- [x] 4.1 Red alerts in the admin modals; role colours on avatar and badge; selected role card border
- [x] 4.2 Handle 401 `INVALID_CREDENTIALS` (no sign-out), 429 `TOO_MANY_ATTEMPTS` on add and remove, 422 `EMAIL_TAKEN`, 422 `CANNOT_REMOVE_SELF`, 404 `ADMIN_NOT_FOUND`, 409 `UNPROCESSABLE` and 502 `MAIL_FAILED` on send, as the spec says

## 5. Docs and done

- [x] 5.0 Mapper turns the admin passcode string (add admin, new admin passcode) into the 20-item array, with tests; the created admin has `lastSignInAt: null`, `you: false`

- [x] 5.1 Docs: update the roles section of `docs/ai-rules/architecture.md` (owner-only routes, Admin role on Settings) and the legend copy note in `docs/ai-rules/design-guidelines.md`
- [x] 5.2 `pnpm compile && pnpm test && pnpm build`
