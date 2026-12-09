# Tasks

## 1. Data

- [x] 1.1 DTOs, mappers (with tests), `ISettingsRepository` (`get`, `getOwn` from `GET /admin/me/settings`, `saveTokens`, `saveAutoBlock`, `saveSession`, `newAdminPasscode`), `SettingsRepository`
- [x] 1.2 `SettingsService` (labels for each value, dirty check per card) with tests

## 2. UI

- [x] 2.1 `use-settings` (Owner), `use-own-settings` (Admin role), `use-settings-draft`, `use-admin-passcode`
- [x] 2.2 `SettingsPage` by role (Owner: all cards; Admin: Admin account only), `TokenSettingsCard` (lifetime only, no Token format row), `AutoBlockCard`, `AdminAccountCard` with anchors `#tokens`, `#security`, `#admin`
- [x] 2.3 `NewPasscodeConfirmModal` (`alertdialog`, navy action), `NewPasscodeModal` (once, no X; "Could not copy. Select the passcode manually." toast)
- [x] 2.4 Read and save the inactivity as the signed-in admin's own value; skeleton cards and load error with Retry

## 3. Checks and docs

- [ ] 3.1 Compare with Settings boards 1 to 3 at 1280px and 390px against the demo-seeded API
- [x] 3.2 After a new admin passcode: this tab stays signed in, another tab is signed out on its next call
- [x] 3.3 Sign in as an Admin-role account: only the Admin account card shows, saving inactivity and making a new passcode work, and no owner-only route is called
- [x] 3.4 Docs: update the Settings section of `docs/ai-rules/design-guidelines.md` (no Token format row, Admin role view)
- [x] 3.5 `pnpm compile && pnpm test && pnpm build`
