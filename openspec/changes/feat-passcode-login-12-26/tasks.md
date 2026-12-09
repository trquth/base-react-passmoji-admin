# Tasks

## 1. UI

- [x] 1.1 `LoginPage` layout (5fr / 7fr, navy panel with dot pattern, logo, hero; one column at 860px and under)
- [x] 1.2 `LoginForm` (app chip, email, passcode with show/hide, Sign in with its disabled look, help line) for both modes
- [x] 1.3 States: wrong passcode alert and red borders, paused view, signed-in view and redirect, admin opening, turned-off or unknown app
- [x] 1.4 `LoginViewUtil` (mode from the URL, alert copy, attempts plural, wait text) with tests
- [x] 1.5 App chip from a public app lookup (Blocked on API; hidden until then)
- [x] 1.6 Send the email with the passcode in both modes; show an API `VALIDATION_ERROR` on email in the email hint

## 2. Checks and docs

- [ ] 2.1 Compare with Login boards 1 to 7 at 1280px and 390px (board 7 is the phone)
- [x] 2.2 Screen reader: alert is read on a wrong passcode, status on success; reduced motion
- [x] 2.3 Docs: update the Login section of `docs/ai-rules/design-guidelines.md` if anything differs from the boards
- [x] 2.4 `pnpm compile && pnpm test && pnpm build`
