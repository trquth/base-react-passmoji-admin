## ADDED Requirements

### Requirement: API version
The system SHALL call the public `GET /health` once when the app starts, without a token, and show its `version` in the sidebar footer as "Passmoji v{version}". When `GET /health` answers 503 `SERVICE_UNAVAILABLE`, the version SHALL be read from the error's own `version` field. Until a version is known the line says "Passmoji".

#### Scenario: Version shown
- **WHEN** `GET /health` answers 200 `{status: "ok", version: "0.3.0", db: "up"}`
- **THEN** the sidebar footer says "Passmoji v0.3.0"

#### Scenario: Version while the database is down
- **WHEN** `GET /health` answers 503 `SERVICE_UNAVAILABLE` "The database is not answering." with `version: "0.3.0"` and `db: "down"`
- **THEN** the footer still says "Passmoji v0.3.0"

#### Scenario: No answer
- **WHEN** `GET /health` gets no answer (`NETWORK`)
- **THEN** the footer says "Passmoji" with no version

### Requirement: Service banner
The system SHALL show a banner at the top of every page, signed in or on the sign-in page, while the API is unavailable: after `GET /health` or any other call answers 503 `SERVICE_UNAVAILABLE`, or after a call gets no answer (`NETWORK`). The banner is `role="status"`, amber (`WARNING` on `WARNING_SOFT`, alert icon, 14px), and does not block the page. Its copy is proposed copy for review: the design has no such state.

#### Scenario: API unavailable
- **WHEN** `GET /admin/users` answers 503 `SERVICE_UNAVAILABLE`
- **THEN** the banner says "Passmoji is having trouble right now. Changes may not save until it's back. We'll keep checking." (proposed copy)

#### Scenario: Health reports the database down
- **WHEN** `GET /health` answers 503 `SERVICE_UNAVAILABLE` "The database is not answering."
- **THEN** the same banner shows

#### Scenario: No connection
- **WHEN** a call gets no answer and the caller gets `NETWORK`
- **THEN** the banner says "Can't reach Passmoji. Check your connection; we'll keep trying." (proposed copy)

#### Scenario: Other errors
- **WHEN** a call answers 500 `INTERNAL_ERROR`, 401 `UNAUTHORIZED` or any 4xx
- **THEN** no banner shows; those errors stay with the page that made the call

### Requirement: Banner clears when the API is back
The system SHALL, while the banner shows, call `GET /health` every 15 seconds, and also when the browser fires `online` or the tab becomes visible. It SHALL hide the banner as soon as `GET /health` answers 200 with `status: "ok"`, and stop checking. Only one check runs at a time.

#### Scenario: Back again
- **WHEN** the banner shows and the next `GET /health` answers 200 `{status: "ok", version: "0.3.0", db: "up"}`
- **THEN** the banner hides and no more checks are made until the next 503 or `NETWORK`

#### Scenario: Still down
- **WHEN** the banner shows and `GET /health` answers 503 `SERVICE_UNAVAILABLE` again
- **THEN** the banner stays and the next check runs 15 seconds later

#### Scenario: Back online
- **WHEN** the banner says "Can't reach Passmoji. Check your connection; we'll keep trying." and the browser fires `online`
- **THEN** `GET /health` is called at once
