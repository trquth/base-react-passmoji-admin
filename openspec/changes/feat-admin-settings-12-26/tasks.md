# Tasks

## 1. Data

- [ ] 1.1 DTOs, mappers (with tests), `ISettingsRepository` (`get`, `saveTokens`, `saveAutoBlock`, `saveSession`, `newAdminPasscode`), `SettingsRepository`
- [ ] 1.2 `SettingsService` (labels for each value, dirty check per card) with tests

## 2. UI

- [ ] 2.1 `use-settings`, `use-settings-draft`, `use-admin-passcode`
- [ ] 2.2 `SettingsPage`, `TokenSettingsCard`, `AutoBlockCard`, `AdminAccountCard` with anchors `#tokens`, `#security`, `#admin`
- [ ] 2.3 `NewPasscodeConfirmModal`, `NewPasscodeModal` (once)

## 3. Checks and docs

- [ ] 3.1 Compare with Settings boards 1 to 3 at 1280px and 390px against the demo-seeded API
- [ ] 3.2 After a new admin passcode: this tab stays signed in, another tab is signed out on its next call

## 4. Design sync (12-08)

- [ ] 4.1 "Could not copy. Select the passcode manually." toast
- [ ] 4.2 Read and save the inactivity as the signed-in admin's own value
