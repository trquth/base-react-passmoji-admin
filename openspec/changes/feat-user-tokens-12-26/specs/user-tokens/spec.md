## ADDED Requirements

### Requirement: Users list
The Users page SHALL load `GET /admin/users?q&filter` and show a table with the columns User (36px avatar with the initial, name, email), Apps (26px outline letter chips for each allowed app, with the app's full name as tooltip and accessible name), Token, Expires, Status and Actions. App names and letters come from `GET /admin/apps/options` (`[{id, name, letter}]`), which both roles may call (API sync 12-08). While loading it shows skeleton rows; on failure, the error and a Retry button.

#### Scenario: Active token
- **WHEN** a user has an active token with 42 minutes left
- **THEN** the row shows the masked token ("🚀🍉🔑 •••"), "in 42 min" and a green "Active token" badge

#### Scenario: Expiring soon
- **WHEN** the API marks a token `soon` (10 minutes or less left)
- **THEN** the expiry is amber, bold, with the clock-alert icon

#### Scenario: Other states
- **WHEN** a user has no token, a revoked token or an expired token
- **THEN** the badge says "No token" (grey), "Revoked" (red) or "Expired" (amber), the token cell says "No token yet", shows the masked token with no note (revoked), or says "Expired", and Expires shows "—" (design sync 12-08)

#### Scenario: Masked token not known
- **WHEN** a user has an active token that the sent log does not list
- **THEN** the token cell says "Hidden"

#### Scenario: Admin role, blocked on API
- **WHEN** the signed-in admin has the role `admin` (`GET /admin/token-log` is owner-only and answers 403)
- **THEN** the sent log is not asked for and every active token cell says "Hidden"; **Blocked on API** until the user list carries the masked token itself (API sync 12-08)

### Requirement: Search and filter
The page SHALL have a search ("Search name or email") and a segmented "Filter by token" with All, Active token, No token and Revoked, each with the API's count. Searching and filtering ask the API (`q`, `filter`); search waits 250 ms after typing. "No token" also lists expired tokens.

#### Scenario: Filter
- **WHEN** the admin picks Revoked
- **THEN** the list asks `filter=revoked` and shows only revoked users

#### Scenario: No match
- **WHEN** nothing matches
- **THEN** "No users match", "Try another name or email, or clear the filter." and "Clear search", which resets the search and the filter

#### Scenario: No users at all
- **WHEN** there are no users
- **THEN** the empty state shows "No users yet" with "Add user" (an addition: the boards have no such state; design sync 12-08)

### Requirement: Add user
"+ Add user" SHALL open a modal (max 460px) that checks, in this order, and shows the first problem in an amber alert: "Enter a name.", "Enter a valid email address.", "Pick at least one app." The API's own message (for example "A user with this email already exists.") shows in the same alert.

#### Scenario: Fields
- **WHEN** the modal opens
- **THEN** it has "Full name", "Email" (hint "Required. They sign in with this email plus their passcode."), "Apps they can sign in to" (one checkbox per app, all checked), a shaded checkbox "Generate a token now" (checked), and Cancel / "Add user"

#### Scenario: Add with a token
- **WHEN** a valid user is added with "Generate a token now" on
- **THEN** "Adding user…" shows, the user is created, a token is generated, and the token modal opens

#### Scenario: Add without a token
- **WHEN** "Generate a token now" is off
- **THEN** the toast says "{name} added." and the list reloads

#### Scenario: Duplicate email
- **WHEN** the API answers "A user with this email already exists."
- **THEN** the modal stays open with that message and the fields kept

### Requirement: Generate token
"Generate token" (no active token) or "New token" (active token) SHALL call `POST /admin/users/:id/tokens` with the lifetime from Settings, showing "Generating token…", then show the token once (max 520px). When the API says a token was `replaced`, an amber note adds "The previous token for this user no longer works."

#### Scenario: Token modal
- **WHEN** a token is generated for Linh Tran
- **THEN** the modal shows "Token for Linh Tran", "{email} · expires after {lifetime}", the 20 emojis as a 10 × 2 grid, "This is the only time the full token is shown. Send it now or copy it somewhere safe.", "Copy token" and a primary "Send by email"

#### Scenario: New token replaces the old one
- **WHEN** the admin picks "New token" for a user with an active token
- **THEN** the modal shows the new token and the replaced note, and the row's expiry restarts

#### Scenario: Copy
- **WHEN** the admin picks "Copy token"
- **THEN** the toast says "Token copied.", or "Could not copy. Select the token manually." when the clipboard is not available (see `feedback-ui`; design sync 12-08)

#### Scenario: Lifetime from Settings
- **WHEN** the token lifetime in Settings is 24 hours
- **THEN** the modal says "expires after 24 hours"

### Requirement: Send by email
"Send by email" SHALL call `POST /admin/users/:id/tokens/send {channel:"email"}`, showing "Sending token…", then close the modal with the toast "Token sent to {email}." On failure the modal stays open with the error so the admin can still copy the token.

#### Scenario: Sent
- **WHEN** sending succeeds
- **THEN** the modal closes, the toast confirms, and the row shows the masked token

### Requirement: Revoke token
"Revoke" (only on rows with an active token, red outline) SHALL open a confirm: "Revoke token for {name}?", "Token {masked} stops working right away. Anyone signed in with it is signed out of every app. You can generate a new token later.", "Keep token" / red "Revoke token". Confirming calls `DELETE /admin/users/:id/tokens/active` with "Revoking token…", then the toast "Token for {name} revoked."

#### Scenario: Revoked
- **WHEN** the admin confirms
- **THEN** the row shows "Revoked" and offers "Generate token"

#### Scenario: Already gone
- **WHEN** the API answers that the user has no active token
- **THEN** an error toast shows its message and the list reloads

### Requirement: Exact values
The page SHALL match the Users boards: table text 14, head 600 on `TABLE_HEAD` in `INK_SOFT`, inline buttons 40px, badges 12/600 on radius 999, table min-width 900 on phones. The masked token is 18px with letter-spacing 2 in the table and 16px in the revoke dialog (design sync 12-08).

#### Scenario: Pixel check
- **WHEN** the page is compared with board "1 · Users list" at 1360px
- **THEN** sizes, colours and copy match

#### Scenario: Filter count pills
- **WHEN** a filter is on
- **THEN** its count pill is tinted (All `ACCENT_SOFT` / `ACCENT_DEEP`, Active token `SUCCESS_SOFT` / `SUCCESS`, No token `NEUTRAL` / `INK_SOFT`, Revoked `DANGER_SOFT` / `DANGER`), and the others are white with `INK_SOFT` text (design sync 12-08)
