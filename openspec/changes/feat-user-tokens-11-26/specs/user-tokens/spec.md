## ADDED Requirements

### Requirement: Emoji token generation
The system SHALL generate a token as 20 distinct emojis picked at random from the fixed set of 30 (see `project.md`) using `crypto.getRandomValues` with a Fisher-Yates shuffle, and SHALL copy and send it as the 20 emojis joined without separators.

#### Scenario: Uniqueness
- **WHEN** a token is generated
- **THEN** it has exactly 20 emojis, no emoji appears twice, and every emoji belongs to the set

#### Scenario: Masked display
- **WHEN** a token is shown in a list or log
- **THEN** only the first 3 emojis are shown followed by "•••"

### Requirement: User list
The Users page SHALL show a table with columns User (initial avatar, name, email), Apps (chips D/L/P with the full app name as label), Token (masked), Expires, Status and Actions.

#### Scenario: Status badges
- **WHEN** a user row is rendered
- **THEN** the status badge is one of "Active token" (green), "No token" (grey), "Revoked" (red) or "Expired" (amber)

#### Scenario: Expiring soon
- **WHEN** an active token has less than the "soon" threshold left
- **THEN** its Expires value is shown in amber and semibold, and non-active users show "—"

### Requirement: Search and filter
The Users page SHALL provide a search box (name or email, case-insensitive) and filter tabs All, Active token, No token (includes expired) and Revoked, each with a live count.

#### Scenario: No results
- **WHEN** search plus filter matches no users
- **THEN** the table is replaced by "No users match" with "Try another name or email, or clear the filter." and a "Clear search" button

### Requirement: Add user
The system SHALL open a modal from "Add user" with Full name, Email, "Apps they can sign in to" (D, L, P checkboxes, all on by default) and a "Generate a token now" option (on by default).

#### Scenario: Invalid email
- **WHEN** the admin submits an email that is not valid
- **THEN** the modal stays open and shows "Enter a valid email address."

#### Scenario: Add with token
- **WHEN** the form is valid and "Generate a token now" is on
- **THEN** the user is created and the one-time token modal opens

### Requirement: Generate or replace token
The system SHALL offer "Generate token" (no active token) or "New token" (active token) on each row, and a new token SHALL replace the previous one immediately.

#### Scenario: One-time view
- **WHEN** a token is generated
- **THEN** a modal "Token for <name>" shows the 20 emojis in a grid with the user's email and "expires after <lifetime>", with Copy and Done buttons
- **AND** the full token cannot be shown again after the modal closes

#### Scenario: Replacing
- **WHEN** the user already had an active token
- **THEN** the modal also states "The previous token for this user no longer works."

### Requirement: Revoke token
The system SHALL offer "Revoke" only for active tokens and SHALL require confirmation.

#### Scenario: Revoke
- **WHEN** the admin confirms "Revoke token"
- **THEN** the user's status becomes "Revoked", the token no longer signs in, and a toast says "Token for <name> revoked."
