# Proposal

## Why

People sign in to an app (Dicto., Lexigram990, PicLingo) and admins sign in to this console on the same page. The design canvas draws it on "Login · every view" (boards 1 to 7). The rules live in `admin-auth`; this change is the page.

## What Changes

- The split-panel sign-in page for `/login` (admin) and `/login?app=<clientId>` (end user): app chip, email, passcode with show/hide, Sign in, and the states: empty, filled, wrong passcode, paused, signed in, admin, phone.

Not built: the Login "layout options" A, B and C, and the board's "Back to sign-in (prototype)" button.

## Capabilities

### New Capabilities
- `passcode-login`: The sign-in page for end users and admins.

### Modified Capabilities

## Impact

- Adds `pages/login/*`, `utils/login-view.util.ts` (with tests), `hooks/auth/use-login-page.ts`.
- Depends on `admin-auth` (sign-in calls, errors), `design-system` (tokens, illustrations, `WField`) and `feedback-ui` (loading modal).
- **Blocked on API**: the app chip's name (no public app lookup) and the pause length in a wrong-passcode answer.
- **Blocked on design**: the "How to recover the admin passcode" link has no target on the board.
