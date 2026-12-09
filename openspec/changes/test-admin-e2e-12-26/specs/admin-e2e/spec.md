## ADDED Requirements

### Requirement: Mocked API
The system SHALL have a browser suite that runs the production build against a mocked API answering every route the admin calls in the Passmoji API's shape (successes in the `{success, data, message, timestamp}` envelope with `message` copied from the body's own `message`, otherwise "OK"; failures as `{success:false, error}`), with data matching the API's demo seed. It SHALL fail any test that makes a request with no handler.

#### Scenario: Unmocked request
- **WHEN** the app calls a route the mock does not know
- **THEN** the request gets 501 and the test fails naming the method and path

#### Scenario: Envelope message
- **WHEN** the mock answers `PUT /admin/settings/tokens` with the body `{message: "Token settings saved.", tokenLifetime: "1h"}`, and `GET /admin/users` with a body that has no `message`
- **THEN** the envelopes carry `message: "Token settings saved."` and `message: "OK"`, as the API's do

#### Scenario: Shapes follow the API, not the app's types
- **WHEN** the mock answers `POST /admin/admins` and `POST /admin/settings/admin-passcode`
- **THEN** `passcode` is one 20-emoji string and the created admin has no `lastSignInAt` or `you`, while `POST /admin/users/:id/tokens` answers `token` as an array of 20 emojis, as the API does

#### Scenario: Error answer
- **WHEN** a test sets `POST /admin/users` to fail with 422 `UNPROCESSABLE` "A user with this email already exists."
- **THEN** the Add user modal shows that message

### Requirement: Roles and admin accounts
The suite SHALL cover email sign-in and both roles, using the demo seed's Owner (`admin@example.com`) and Admin (`mai.do@example.com`).

#### Scenario: Admin role navigation
- **WHEN** the Admin-role session opens the app and types `/apps`
- **THEN** the sidebar shows Users and Settings only, and `/apps` shows the "can't open" state without calling `GET /admin/apps`

#### Scenario: Admin role on Users
- **WHEN** the Admin-role session opens Users and generates a token
- **THEN** `GET /admin/token-log` and `GET /admin/settings` are not called, active tokens say "Hidden", and the token modal says "expires after {lifetime}" from the answer's `expiresAt`

#### Scenario: Admin role on Settings
- **WHEN** the Admin-role session opens Settings
- **THEN** only the Admin account card shows, loaded from `GET /admin/me/settings`, and saving 1 hour sends `PUT /admin/settings/session {inactivity: "1h"}` with the toast "Admin account settings saved."

#### Scenario: 403 while navigating
- **WHEN** a test makes `GET /admin/security/ips` answer 403 `ADMIN_ROLE_REQUIRED` "Only the owner can open this part of Passmoji Admin." for an Owner session
- **THEN** Security shows the "can't open" state, the session is kept, and Users still opens

#### Scenario: Add and remove an admin
- **WHEN** the Owner adds an admin with their passcode, then removes them
- **THEN** the passcode shows once, the row appears, and after removal the row is gone and the toast says "{name} is no longer an admin."

#### Scenario: Wrong owner passcode
- **WHEN** the mock answers `POST /admin/admins` with 401 `INVALID_CREDENTIALS` "That passcode is not right." and `attemptsLeft: 4`
- **THEN** step 2 stays open with that message in a red alert, and the session is kept

### Requirement: Failure journeys
The suite SHALL cover the API failures a page must survive without losing a one-time secret or the session.

#### Scenario: Mail down
- **WHEN** the mock answers `POST /admin/users/:id/tokens/send` with 502 `MAIL_FAILED` "We couldn't send the email. Copy the token instead."
- **THEN** the token modal stays open with that message and "Copy token" still works

#### Scenario: Token no longer held
- **WHEN** the mock answers `POST /admin/users/:id/tokens/send` with 409 `UNPROCESSABLE` "Generate a token first."
- **THEN** the token modal stays open with that message

#### Scenario: Permanent block
- **WHEN** the mock answers `POST /auth/admin/signin` with 429 `TOO_MANY_ATTEMPTS` "Sign-in is paused for a while." and `retryAfterSeconds: null`
- **THEN** the paused view says "Too many wrong passcodes came from this network. If you think this is a mistake, ask your Passmoji admin." with no "Try again in", and shows no fields

### Requirement: Journeys per capability
The suite SHALL have one spec file per capability (`auth`, `login`, `users`, `apps`, `security`, `settings`, `admins`, `shell`, `feedback`) that walks every scenario of that capability's spec, using the mock's answers rather than live data, and a `screens` file that takes one baseline per design board (Login 1 to 7, Users 1 to 8, Apps 1 to 9, Security 1 to 5, Settings 1 to 7, Loading & Modals).

#### Scenario: Scenario coverage
- **WHEN** a capability spec lists a WHEN/THEN scenario
- **THEN** its spec file has a test that names the requirement and scenario

#### Scenario: Board baselines
- **WHEN** `pnpm e2e:screens` runs in Docker
- **THEN** each board has a baseline at 1280px, and the phone project adds one for Login 7

### Requirement: Desktop and phone
The suite SHALL run every spec on a desktop project (1280 × 800) and a phone project (390 × 844, touch).

#### Scenario: Both projects
- **WHEN** `pnpm e2e` runs
- **THEN** each spec runs once per project

### Requirement: Accessibility checks
The suite SHALL run axe (WCAG 2.1 A and AA) on every page and every modal and fail on serious or critical violations; accepted exceptions are listed with a reason.

#### Scenario: Missing label
- **WHEN** an input has no label
- **THEN** the a11y test fails

### Requirement: No secrets in artefacts
The suite SHALL NOT show a full token, client secret or passcode in screenshots, traces or logs: emoji grids and secret boxes are masked in baselines and fixtures use fake values.

#### Scenario: Token modal baseline
- **WHEN** the token modal baseline is taken
- **THEN** the emoji grid is masked

### Requirement: API contract
The system SHALL keep a committed snapshot of the API's Swagger operations (method, path, request-body fields) and a unit test that drives every repository method through a fake `ApiBase` and fails when a call's method, path or body field is not in the snapshot. `pnpm api:snapshot` refreshes the snapshot from `{API}/docs-json`.

#### Scenario: Call matches Swagger
- **WHEN** a repository calls `POST /admin/settings/admin-passcode` with `{confirm: true}`
- **THEN** the contract test passes, because the snapshot lists that path with a required `confirm` field

#### Scenario: Drift
- **WHEN** a repository sends a body field the snapshot does not list, or a path it does not contain
- **THEN** the contract test fails naming the method and path

### Requirement: Apps platforms and labels
The suite SHALL cover the design update of 12-09: the Add app platform picker, the card's platforms line, and the accessible names of token and passcode emoji groups.

#### Scenario: Platform picker
- **WHEN** a test opens Add app
- **THEN** Web is on; "All platforms" turns all four on and off; with none on, "Add app" shows "Pick at least one platform." and sends nothing; with macOS app and Web on, the request carries `platform: "macOS app"` (the first in order, **Blocked on API**) and the new card shows the platform the API returned

#### Scenario: Emoji group names
- **WHEN** a token modal and an admin passcode modal are open
- **THEN** their emoji groups are named "Token, 20 emojis" and "Passcode, 20 emojis"

### Requirement: Smoke run
The suite SHALL have a smoke project that signs in to a real, demo-seeded API, opens Users, Apps, Security and Settings, and signs out, without changing any data.

#### Scenario: Smoke
- **WHEN** `pnpm e2e:smoke` runs with `E2E_API_URL`, `E2E_ADMIN_EMAIL` and `E2E_ADMIN_PASSCODE`
- **THEN** every page loads with data and the run leaves the API unchanged

#### Scenario: Dialogs opened, not confirmed
- **WHEN** the smoke run opens "Add admin" and the "Make a new admin passcode" confirm, and uses the Users and Security filters
- **THEN** every list answer is read once against the real API, and no write other than sign-in and sign-out is sent
