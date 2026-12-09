# Tasks

## 1. Data

- [x] 1.1 DTOs, mappers (with tests), `IAppRepository` (`list`, `create`, `setEnabled`, `remove`, `rotateSecret`), `AppRepository`
- [x] 1.2 `AppService`: `validateNewApp` (design order), `validateRedirect`, `summary`, with tests

## 2. UI

- [x] 2.1 `use-apps`, `use-app-actions` (404 `NOT_FOUND` "App not found." on toggle, new secret and remove → error toast and reload)
- [x] 2.2 `AppsPage`, `AppCard` (tile, platform, switch, badge, Client ID with copy, redirect, scopes, New secret, Remove), summary line
- [x] 2.3 `AddAppModal` (show the API's message or first `details` issue in the alert: "Use 60 characters or fewer.", "An app with this name already exists.", "Pick macOS app, Web, iOS or Android."), `AppSecretModal` (new and rotated), `DisableAppModal`, `RotateSecretModal`, `RemoveAppModal`; "Could not copy." toast for Client ID and secret copy failures
- [x] 2.4 Empty state, skeleton cards, load error with Retry

## 3. Platforms (design update 12-09)

- [x] 3.1 `AppModel.platforms` and `NewAppInput.platforms` (list); `AppService.validateNewApp` adds "Pick at least one platform." (name, redirect, platforms, scopes); `platformLabel` ("All platforms" or joined with " · "); the single shim in `AppService.add` sends the first picked platform in canonical order (**Blocked on API**), with tests
- [x] 3.2 `AddAppModal`: "Platforms" multi-select with "Pick one or more", "All platforms" toggle, divider and four toggle buttons (a multi mode on the existing choice group); `AppCard` shows `platformLabel`

## 4. Checks and docs

- [ ] 4.1 Compare with Apps boards 1 to 9 at 1280px and 390px against the demo-seeded API
- [x] 4.2 Unit test the redirect rule with `https://a.b/c`, `dicto://callback`, `http://a.b`, `javascript://x`, `file:///etc`
- [x] 4.3 Docs: update `docs/ai-rules/architecture.md` if the routes or shapes differ
- [x] 4.4 `pnpm compile && pnpm test && pnpm build`
