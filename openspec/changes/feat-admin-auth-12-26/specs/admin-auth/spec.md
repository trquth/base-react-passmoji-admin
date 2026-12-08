## ADDED Requirements

### Requirement: API errors
The system SHALL turn every failed call into one error with the API's `code`, its `message` (plain copy, safe to show), and `attemptsLeft` and `retryAfterSeconds` when present. A call with no answer SHALL become code `NETWORK` with "Could not reach Passmoji. Check your connection and try again." Code branches on `code` only.

#### Scenario: Business error
- **WHEN** `POST /admin/users` answers 422 `UNPROCESSABLE` "A user with this email already exists."
- **THEN** the caller gets that code and message

#### Scenario: No connection
- **WHEN** the API cannot be reached
- **THEN** the caller gets `NETWORK` and the message above

### Requirement: Admin sign-in
The system SHALL sign an admin in with `POST /auth/admin/signin {passcode}`, where the passcode is read as 20 emojis (spaces and VS16 removed, see `design-system`). Nothing is sent while the passcode is empty. On success it SHALL keep `{token, expiresAt}` and send the admin to the page they first asked for, or `/users`.

#### Scenario: Correct passcode
- **WHEN** the demo admin passcode is submitted
- **THEN** the admin lands on `/users` (or the page they asked for before signing in)

#### Scenario: Wrong passcode
- **WHEN** the API answers `INVALID_CREDENTIALS` with `attemptsLeft: 2`
- **THEN** the page is told the passcode was wrong and 2 attempts are left

#### Scenario: Paused
- **WHEN** the API answers `TOO_MANY_ATTEMPTS` with `retryAfterSeconds: 700`
- **THEN** the page is told sign-in is paused and to try again in 12 minutes

#### Scenario: Blocked permanently
- **WHEN** `TOO_MANY_ATTEMPTS` comes with `retryAfterSeconds: null`
- **THEN** the page is told sign-in is paused with no time, and to ask a Passmoji admin

#### Scenario: Email, blocked on API
- **WHEN** an admin signs in once `admin-accounts` lands on the API
- **THEN** the request also carries their email; until then the email is checked on the page and not sent

### Requirement: Session
The system SHALL keep the session in sessionStorage under `passmoji.session` and in memory when storage is blocked, restore it before the first render, and drop it when `expiresAt` has passed. No secret other than the access token is ever stored.

#### Scenario: Reload
- **WHEN** a signed-in admin reloads the tab
- **THEN** they stay on the same page, signed in

#### Scenario: New tab
- **WHEN** the admin opens the admin in a new tab
- **THEN** that tab asks them to sign in

### Requirement: Signed out by the API
On a 401 from any admin call the system SHALL clear the session once (even if several calls fail together), send the admin to `/login` keeping the page they were on as `from`, and show the API's message as a toast, falling back to "You were signed out after being away. Sign in again."

#### Scenario: Inactivity
- **WHEN** the admin comes back after the inactivity limit and opens Apps
- **THEN** they land on sign-in with the toast "You were signed out after being away. Sign in again.", and after signing in they return to Apps

#### Scenario: Passcode changed elsewhere
- **WHEN** another session makes a new admin passcode and this tab calls the API
- **THEN** this tab is signed out the same way

### Requirement: Route guards
`RequireAuth` SHALL send a visitor without a session to `/login` and keep the address they wanted; `RedirectIfSignedIn` SHALL send a signed-in admin away from the admin sign-in page. The end-user sign-in page (`/login?app=…`) is never redirected.

#### Scenario: Deep link while signed out
- **WHEN** a signed-out visitor opens `/security`
- **THEN** they see the admin sign-in, and land on `/security` after signing in

### Requirement: Sign out
Signing out SHALL clear the session on this device at once, then call `POST /auth/signout` best effort, and show the sign-in page with "You've signed out."

#### Scenario: API down during sign-out
- **WHEN** `POST /auth/signout` fails
- **THEN** the admin is still signed out on this device

### Requirement: End-user sign-in call
The system SHALL sign an end user in to an app with `POST /auth/signin {clientId, passcode}`, without creating an admin session, and return the API's `redirectUri` and `message`.

#### Scenario: App turned off
- **WHEN** the API answers 403 `FORBIDDEN` "Sign-in to PicLingo is turned off."
- **THEN** the page gets that message to show
