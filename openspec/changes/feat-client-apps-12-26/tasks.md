# Tasks

## 1. Data

- [ ] 1.1 DTOs, mappers (with tests), `IAppRepository` (`list`, `create`, `setEnabled`, `remove`, `rotateSecret`), `AppRepository`
- [ ] 1.2 `AppService`: `validateNewApp` (design order), `validateRedirect`, `summary`, with tests

## 2. UI

- [ ] 2.1 `use-apps`, `use-app-actions`
- [ ] 2.2 `AppsPage`, `AppCard` (tile, platform, switch, badge, Client ID with copy, redirect, scopes, New secret, Remove), summary line
- [ ] 2.3 `AddAppModal`, `AppSecretModal` (new and rotated), `DisableAppModal`, `RotateSecretModal`, `RemoveAppModal`
- [ ] 2.4 Empty state, skeleton cards, load error with Retry

## 3. Checks and docs

- [ ] 3.1 Compare with Apps boards 1 to 9 at 1280px and 390px against the demo-seeded API
- [ ] 3.2 Unit test the redirect rule with `https://a.b/c`, `dicto://callback`, `http://a.b`, `javascript://x`, `file:///etc`

## 4. Design sync (12-08)

- [ ] 4.1 "Could not copy." toast for Client ID and secret copy failures
- [ ] 4.2 Show the API's name-length and platform messages in the Add app alert
