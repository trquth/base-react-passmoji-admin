## ADDED Requirements

### Requirement: API responses and errors
The system SHALL read every success as the envelope `{success: true, data, message, meta?, timestamp}` and hand callers `data` (a 204 has no body). It SHALL turn every failure into one error with the API's `code`, `message` (plain copy, safe to show), `details`, `attemptsLeft` and `retryAfterSeconds` when present, and code branches on `code` only (API sync 12-08).

#### Scenario: Failure shape and codes
- **WHEN** a call answers `{success: false, error: {code, message, details?, ...extra}, timestamp}`
- **THEN** the caller gets `code` (one of `VALIDATION_ERROR`, `UNAUTHORIZED`, `FORBIDDEN`, `ADMIN_ROLE_REQUIRED`, `NOT_FOUND`, `ADMIN_NOT_FOUND`, `UNPROCESSABLE`, `EMAIL_TAKEN`, `CANNOT_REMOVE_SELF`, `INVALID_CREDENTIALS`, `TOO_MANY_ATTEMPTS`, `MAIL_FAILED`, `SERVICE_UNAVAILABLE`, `INTERNAL_ERROR`), `message`, `details` (`[{field, issue}]`) and the extras

#### Scenario: Success
- **WHEN** `GET /admin/settings` answers `{success: true, data: {tokenLifetime: "1h", …}}`
- **THEN** the caller gets the settings object itself

#### Scenario: Business error
- **WHEN** `POST /admin/users` answers 422 `UNPROCESSABLE` "A user with this email already exists."
- **THEN** the caller gets that code and message

#### Scenario: Validation details
- **WHEN** `POST /admin/users` answers 422 `VALIDATION_ERROR` with `details` for `name` and `email`
- **THEN** the caller gets both details, and the form shows the first one in the design's order

#### Scenario: Wrong role
- **WHEN** any call answers 403 `ADMIN_ROLE_REQUIRED`
- **THEN** the session is kept and the page shows `admin-accounts`' "can't open" state

#### Scenario: No connection
- **WHEN** the API cannot be reached
- **THEN** the caller gets `NETWORK` and the message above

### Requirement: Admin sign-in
The system SHALL sign an admin in with `POST /auth/admin/signin {email, passcode}`, where the passcode is read as 20 emojis (spaces and VS16 removed, see `design-system`). Nothing is sent while the email is invalid or the passcode is empty. On success it SHALL keep the session, put the returned admin in `auth.store`, and send the admin to the page they first asked for, or `/users` (API sync 12-08).

#### Scenario: Session from the answer
- **WHEN** the API answers `{accessToken, expiresIn: 43200, admin: {id, name, email, role}}`
- **THEN** the session is `{accessToken, expiresAt}` with `expiresAt` = now + 12 hours, and `auth.store` holds the admin

#### Scenario: Correct passcode
- **WHEN** an admin's email and passcode are submitted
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

#### Scenario: Email in any case
- **WHEN** the admin types their email with capitals
- **THEN** it is sent as typed (trimmed); the API matches it ignoring case

### Requirement: Session
The system SHALL keep the session in sessionStorage under `passmoji.session` and in memory when storage is blocked, restore it before the first render, and drop it when `expiresAt` has passed. No secret other than the access token is ever stored; the admin's `{id, name, email, role}` is kept in memory only and loaded again from `GET /admin/me` on restore (see `admin-accounts`).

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
The system SHALL sign an end user in to an app with `POST /auth/signin {clientId, email, passcode}` (API sync 12-08), without creating an admin session, and return the API's `redirectUri` and `message`.

#### Scenario: App turned off
- **WHEN** the API answers 403 `FORBIDDEN` "Sign-in to PicLingo is turned off."
- **THEN** the page gets that message to show
