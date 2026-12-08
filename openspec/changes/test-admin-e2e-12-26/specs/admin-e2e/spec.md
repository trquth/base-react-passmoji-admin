## ADDED Requirements

### Requirement: Mocked API
The browser suite SHALL run the production build against a mocked API that answers every route the admin calls in the Passmoji API's shape, with data matching the API's demo seed, and SHALL fail any test that makes a request with no handler.

#### Scenario: Unmocked request
- **WHEN** the app calls a route the mock does not know
- **THEN** the request gets 501 and the test fails naming the method and path

#### Scenario: Error answer
- **WHEN** a test sets `POST /admin/users` to fail with `UNPROCESSABLE` "A user with this email already exists."
- **THEN** the Add user modal shows that message

### Requirement: Desktop and phone
Every spec SHALL run on a desktop project (1280 × 800) and a phone project (390 × 844, touch).

#### Scenario: Both projects
- **WHEN** `pnpm e2e` runs
- **THEN** each spec runs once per project

### Requirement: Accessibility checks
The suite SHALL run axe (WCAG 2.1 A and AA) on every page and every modal and fail on serious or critical violations; accepted exceptions are listed with a reason.

#### Scenario: Missing label
- **WHEN** an input has no label
- **THEN** the a11y test fails

### Requirement: No secrets in artefacts
Screenshots, traces and logs SHALL NOT show a full token, client secret or passcode: emoji grids and secret boxes are masked in baselines and fixtures use fake values.

#### Scenario: Token modal baseline
- **WHEN** the token modal baseline is taken
- **THEN** the emoji grid is masked

### Requirement: Smoke run
A smoke project SHALL sign in to a real, demo-seeded API, open Users, Apps, Security and Settings, and sign out, without changing any data.

#### Scenario: Smoke
- **WHEN** `pnpm e2e:smoke` runs with `E2E_API_URL` and `E2E_ADMIN_PASSCODE`
- **THEN** every page loads with data and the run leaves the API unchanged
