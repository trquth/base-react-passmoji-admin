# Tasks

## 1. Data

- [ ] 1.1 DTOs, mappers (with tests), `IAdminRepository` (`me`, `list`, `add`, `sendPasscode`, `remove`), `AdminRepository`, `AdminService` (`validateNewAdmin` in the design's order, last sign-in text) with tests
- [ ] 1.2 `GET /admin/me` after sign-in and on restore; `auth.store` keeps `{id, name, email, role}`

## 2. UI

- [ ] 2.1 `AdminsCard` (table, legend, "+ Add admin") with anchor `#admins`
- [ ] 2.2 `AddAdminModal` (3 steps, red alerts), `RemoveAdminModal`
- [ ] 2.3 Nav and routes by role; "You can't open this page" state, also on `403 ADMIN_ROLE_REQUIRED`
- [ ] 2.4 Name and initial in the sidebar from `GET /admin/me`

## 3. Checks and docs

- [ ] 3.1 Compare with Settings boards 4 to 7 and Login board 6 at 1280px and 390px against the API
- [ ] 3.2 Sign in as an Admin-role account: only Users shows, and `/apps` shows the "can't open" state

## 4. Design sync (12-08)

- [ ] 4.1 Red alerts in the admin modals; role colours on avatar and badge; selected role card border
- [ ] 4.2 Handle `INVALID_CREDENTIALS`, `TOO_MANY_ATTEMPTS`, `EMAIL_TAKEN`, `CANNOT_REMOVE_SELF`, `ADMIN_NOT_FOUND`, 409 and `MAIL_FAILED` as the spec says
