## ADDED Requirements

### Requirement: API responses and errors
The system SHALL read every success as the envelope `{success: true, data, message, meta?, timestamp}` and hand callers `data` (a 204 has no body). It SHALL turn every failure into one `ApiErrorResponse` with the API's `code`, `message` (plain copy, safe to show), `details` (`[{field, issue}]`), `attemptsLeft` and `retryAfterSeconds` when present. Code branches on `code` only, never on the message.

#### Scenario: Failure shape and codes
- **WHEN** a call answers `{success: false, error: {code, message, details?, ...extra}, timestamp}`
- **THEN** the caller gets `code` (one of `VALIDATION_ERROR`, `UNAUTHORIZED`, `FORBIDDEN`, `ADMIN_ROLE_REQUIRED`, `NOT_FOUND`, `ADMIN_NOT_FOUND`, `UNPROCESSABLE`, `EMAIL_TAKEN`, `CANNOT_REMOVE_SELF`, `INVALID_CREDENTIALS`, `TOO_MANY_ATTEMPTS`, `MAIL_FAILED`, `SERVICE_UNAVAILABLE`, `INTERNAL_ERROR`, or the client-only `NETWORK`), `message`, `details` and the extras

#### Scenario: Success
- **WHEN** `GET /admin/settings` answers 200 `{success: true, data: {tokenLifetime: "1h", …}}`
- **THEN** the caller gets the settings object itself

#### Scenario: Business error
- **WHEN** `POST /admin/users` answers 422 `UNPROCESSABLE` "A user with this email already exists."
- **THEN** the caller gets that code and message

#### Scenario: Validation details
- **WHEN** `POST /admin/users` answers 422 `VALIDATION_ERROR` with `details` for `name` and `email`
- **THEN** the caller gets both details, and the form shows the first one in the design's order

#### Scenario: Server error without a code
- **WHEN** a call answers 502 with an HTML page, or a 5xx JSON body with no `error.code`
- **THEN** the caller gets `INTERNAL_ERROR` "Something went wrong.", not `NETWORK`

### Requirement: Network failures
The system SHALL use the client-only code `NETWORK` with "Could not reach Passmoji. Check your connection and try again." only when the request failed or no answer came back (offline, DNS failure, CORS refusal, timeout). Any answer with a status, even one without a readable body, is mapped from that status instead.

#### Scenario: No connection
- **WHEN** `GET /admin/users` gets no answer because the device is offline
- **THEN** the caller gets `NETWORK` and "Could not reach Passmoji. Check your connection and try again."

#### Scenario: Answer without a body
- **WHEN** `GET /admin/apps` answers 404 with an empty body
- **THEN** the caller gets `NOT_FOUND`, not `NETWORK`

### Requirement: Wait time
The system SHALL read the wait of a 429 `TOO_MANY_ATTEMPTS` from `error.retryAfterSeconds` first and from the `Retry-After` header second (the API exposes it through CORS). `retryAfterSeconds: null` SHALL mean a permanent block, whatever the header says.

#### Scenario: Wait in the body
- **WHEN** `POST /auth/admin/signin` answers 429 `TOO_MANY_ATTEMPTS` "Sign-in is paused for a while." with `retryAfterSeconds: 700`
- **THEN** the caller gets `retryAfterSeconds: 700`

#### Scenario: Wait in the header only
- **WHEN** a 429 `TOO_MANY_ATTEMPTS` body has no `retryAfterSeconds` key and the answer has `Retry-After: 120`
- **THEN** the caller gets `retryAfterSeconds: 120`

#### Scenario: Permanent block
- **WHEN** a 429 `TOO_MANY_ATTEMPTS` body has `retryAfterSeconds: null`
- **THEN** the caller gets `retryAfterSeconds: null` and the page shows no wait time

### Requirement: Wrong role
The system SHALL treat 403 `ADMIN_ROLE_REQUIRED` as a missing permission, not a sign-out: `ApiBase` SHALL call `onRoleRequired()`, keep the session, and still reject the call with the error.

#### Scenario: Wrong role
- **WHEN** `GET /admin/apps` answers 403 `ADMIN_ROLE_REQUIRED` "Only the owner can open this part of Passmoji Admin."
- **THEN** `onRoleRequired()` runs once, the session is kept, and the page shows `admin-accounts`' "can't open" state

### Requirement: No refresh and no secrets in logs
The system SHALL NOT try to refresh a token (the API has no refresh route), and SHALL NOT log request or response bodies, because they carry `passcode`, `ownerPasscode`, tokens and secrets. Logs keep the method, path, status and error `code` only.

#### Scenario: 401 without refresh
- **WHEN** `GET /admin/users` answers 401 `UNAUTHORIZED`
- **THEN** no refresh call is made and the request is not replayed; the session ends as "Signed out by the API" says

#### Scenario: Sign-in not logged
- **WHEN** `POST /auth/admin/signin` is sent with `{email, passcode}`
- **THEN** the log line says the method and path only, and the passcode appears in no log

### Requirement: Admin sign-in
The system SHALL sign an admin in with `POST /auth/admin/signin {email, passcode}`, where the passcode is read as 20 emojis (spaces and VS16 removed, see `design-system`). Nothing is sent while the email is invalid or the passcode is empty. On success it SHALL keep the session, put the returned admin in `auth.store`, and send the admin to the page they first asked for, or `/users`.

#### Scenario: Session from the answer
- **WHEN** `POST /auth/admin/signin` answers 200 `{accessToken, expiresIn: 43200, admin: {id, name, email, role}}`
- **THEN** the session is `{accessToken, expiresAt}` with `expiresAt` = now + 12 hours, and `auth.store` holds the admin

#### Scenario: Correct passcode
- **WHEN** an admin's email and passcode are submitted
- **THEN** the admin lands on `/users` (or the page they asked for before signing in)

#### Scenario: Wrong passcode
- **WHEN** `POST /auth/admin/signin` answers 401 `INVALID_CREDENTIALS` "That email and passcode don't match, or the passcode has expired." with `attemptsLeft: 2`
- **THEN** the page is told the passcode was wrong and 2 attempts are left

#### Scenario: Paused
- **WHEN** `POST /auth/admin/signin` answers 429 `TOO_MANY_ATTEMPTS` "Sign-in is paused for a while." with `retryAfterSeconds: 700`
- **THEN** the page is told sign-in is paused and to try again in 12 minutes

#### Scenario: Blocked permanently
- **WHEN** `POST /auth/admin/signin` answers 429 `TOO_MANY_ATTEMPTS` with `retryAfterSeconds: null`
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
The system SHALL, on a 401 `UNAUTHORIZED` from any admin call, clear the session once (even if several calls fail together), send the admin to `/login` keeping the page they were on as `from`, and show the API's message as a toast, falling back to "You were signed out after being away. Sign in again."

#### Scenario: Inactivity
- **WHEN** the admin comes back after the inactivity limit, opens Apps, and `GET /admin/apps` answers 401 `UNAUTHORIZED` "You were signed out after being away. Sign in again."
- **THEN** they land on sign-in with the toast "You were signed out after being away. Sign in again.", and after signing in they return to Apps

#### Scenario: Wrong owner passcode is not a sign-out
- **WHEN** `POST /admin/admins` or `DELETE /admin/admins/:id` answers 401 `INVALID_CREDENTIALS` "That passcode is not right."
- **THEN** the session is kept and the caller gets the error to show in its modal

#### Scenario: Passcode changed elsewhere
- **WHEN** another session makes a new admin passcode and this tab's next call answers 401 `UNAUTHORIZED` "Sign in as an admin to continue."
- **THEN** this tab is signed out the same way, with that message as the toast

### Requirement: Route guards
The system SHALL guard routes: `RequireAuth` sends a visitor without a session to `/login` and keeps the address they wanted, and `RedirectIfSignedIn` sends a signed-in admin away from the admin sign-in page. The end-user sign-in page (`/login?app=…`) is never redirected.

#### Scenario: Deep link while signed out
- **WHEN** a signed-out visitor opens `/security`
- **THEN** they see the admin sign-in, and land on `/security` after signing in

### Requirement: Sign out
The system SHALL, on sign-out, clear the session on this device at once, then call `POST /auth/signout` best effort, and show the sign-in page with "You've signed out."

#### Scenario: API down during sign-out
- **WHEN** `POST /auth/signout` fails with `NETWORK` or a 5xx
- **THEN** the admin is still signed out on this device

### Requirement: End-user sign-in call
The system SHALL sign an end user in to an app with `POST /auth/signin {clientId, email, passcode}`, without creating an admin session, and return the API's `redirectUri` and `message`.

#### Scenario: App turned off
- **WHEN** `POST /auth/signin` answers 403 `FORBIDDEN` "Sign-in to PicLingo is turned off."
- **THEN** the page gets that message to show
