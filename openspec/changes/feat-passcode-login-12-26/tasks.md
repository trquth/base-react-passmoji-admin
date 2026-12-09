# Tasks

## 1. UI

- [ ] 1.1 `LoginPage` layout (5fr / 7fr, navy panel with dot pattern, logo, hero; one column at 860px and under)
- [ ] 1.2 `LoginForm` (app chip, email, passcode with show/hide, Sign in, help line) for both modes
- [ ] 1.3 States: wrong passcode alert, paused view, signed-in view and redirect, admin opening, turned-off app
- [ ] 1.4 `LoginViewUtil` (mode from the URL, alert copy, attempts plural, wait text) with tests
- [ ] 1.5 App chip from a public app lookup (Blocked on API; hidden until then)

## 2. Checks

- [ ] 2.1 Compare with Login boards 1 to 7 at 1280px and 390px (board 7 is the phone)
- [ ] 2.2 Screen reader: alert is read on a wrong passcode, status on success; reduced motion

## 3. Design sync (12-08)

- [ ] 3.1 Send the email with the passcode in both modes; show an API `VALIDATION_ERROR` on email in the email hint
