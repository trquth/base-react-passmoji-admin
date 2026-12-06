## ADDED Requirements

### Requirement: Backend selection
The system SHALL call the Passmoji API at `/api` by default and SHALL use the in-memory mock only when `VITE_USE_MOCK=1` or when running tests.

#### Scenario: Default
- **WHEN** the app starts without `VITE_USE_MOCK`
- **THEN** every request goes to `/api/...`, which the dev server proxies to the API

### Requirement: Session token
The system SHALL send `Authorization: Bearer <accessToken>` on every admin request, keep the token only for the browser session, and never store a passcode, token or secret.

#### Scenario: Sign in
- **WHEN** the admin passcode is accepted by `POST /api/auth/admin/signin`
- **THEN** the returned `accessToken` is kept for the session and admin routes open

#### Scenario: Sign out
- **WHEN** the admin confirms Sign out
- **THEN** `POST /api/auth/signout` is sent and the token is removed

### Requirement: Expired or invalid session
The system SHALL end the session on any 401 from an admin request and show the API's message.

#### Scenario: Idle limit reached on the server
- **WHEN** an admin request answers 401
- **THEN** the token is removed, the app routes to `/login`, and a toast shows the API message

### Requirement: Error mapping
The system SHALL branch on the API's `error.code`, never on its message text.

#### Scenario: Wrong passcode
- **WHEN** the API answers 401 `INVALID_CREDENTIALS` with `attemptsLeft`
- **THEN** the login page shows the attempts left

#### Scenario: Paused
- **WHEN** the API answers 429 `TOO_MANY_ATTEMPTS` with `retryAfterSeconds`
- **THEN** the login page shows the paused state with the wait rounded up to whole minutes, or no wait when it is null (permanent block)

#### Scenario: Validation
- **WHEN** the API answers 422 with a message
- **THEN** the form shows that message next to the field

### Requirement: End-user sign-in
The system SHALL sign an end user in with the app's client ID (`/login?app=<clientId>`) and the passcode, then redirect to the `redirectUri` the API returns.

#### Scenario: Signed in
- **WHEN** `POST /api/auth/signin` succeeds
- **THEN** the page shows the API's message and redirects to `redirectUri`

#### Scenario: App turned off
- **WHEN** the API answers 403 for a turned-off app
- **THEN** the page shows the API's message and no passcode is counted as wrong
