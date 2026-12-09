# Proposal

## Why

People sign in to an app (Dicto., Lexigram990, PicLingo) and admins sign in to this console on the same page: board "Login · every view" (1 to 7). The rules live in `admin-auth`; this change is the page.

## What Changes

- The split-panel sign-in page for `/login` (admin) and `/login?app=<clientId>` (end user): app chip, email, passcode with show/hide, Sign in, and the states: filled, wrong passcode, paused, signed in, admin, phone.

## Capabilities

### New Capabilities
- `passcode-login`: The sign-in page's layout, fields, states and copy for end users and admins. Sign-in rules stay in `admin-auth`.

### Modified Capabilities

## Impact

- Adds `pages/login/*` (`LoginPage`, `LoginPanel`, `LoginForm`, `LoginStatus`), `LoginViewUtil` (with tests).
- Uses `admin-auth` hooks only.
- **Blocked on API**: the app's name for the chip before sign-in (no public app lookup); the pause length in a wrong-passcode answer.
- Open item: the "How to recover the admin passcode" link has no target in the design.

## Design sync (12-08)

Login boards 1 to 7 were compared with this spec: layout, copy and states already match. API sync: both sign-in calls now take the email, so it is sent in both modes and an API refusal of the email shows in its hint. The app chip lookup and the pause length stay **Blocked on API**.
