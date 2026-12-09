## ADDED Requirements

### Requirement: Users list
The system SHALL load `GET /admin/users?q&filter` on the Users page and show a table with the columns User (36px avatar with the initial, name, email), Apps (26px outline letter chips for each allowed app, with the app's full name as tooltip and accessible name), Token, Expires, Status and Actions. App names and letters come from `GET /admin/apps/options` (`[{id, name, letter}]`), which both roles may call. While loading it shows skeleton rows; on failure, the error and a Retry button.

#### Scenario: Card and toolbar
- **WHEN** the page is drawn
- **THEN** the table sits in a white card (radius 14) under a toolbar (padding 16/20, bottom border), the card's visually hidden h2 is "User list", and a `min-width` of 900 makes the table scroll sideways on phones

#### Scenario: Columns
- **WHEN** the table is drawn
- **THEN** the head is 600 `INK_SOFT` (padding 12/20 on the first and last column, 12/12 between), rows have a top border and 12px padding, Actions is right-aligned with 40px buttons ("Generate token" or "New token" with an icon, a red-outline "Revoke" only with an active token), and the status is a 12/600 badge

#### Scenario: Token group name
- **WHEN** a token modal shows the 20 emojis
- **THEN** the emoji group's accessible name is "Token, 20 emojis" (an admin passcode's is "Passcode, 20 emojis")

#### Scenario: Active token
- **WHEN** an Owner sees a user with an active token, 42 minutes left and a masked token in `GET /admin/token-log`
- **THEN** the row shows the masked token ("🚀🍉🔑 •••"), "in 42 min" and a green "Active token" badge

#### Scenario: Expiring soon
- **WHEN** `GET /admin/users` marks an active token `soon: true` (the API sets it at 10 minutes or less left)
- **THEN** the expiry is amber, bold, with the clock-alert icon; with `soon: false` it has no icon, and the page never works out the threshold itself

#### Scenario: Other states
- **WHEN** a user has no token, a revoked token or an expired token
- **THEN** the badge says "No token" (grey), "Revoked" (red) or "Expired" (amber), the token cell says "No token yet", shows the masked token with no note (revoked), or says "Expired", and Expires shows "—"

#### Scenario: Expired counts under No token
- **WHEN** `GET /admin/users?filter=none` answers
- **THEN** the list includes users whose state is `expired` as well as `none`, and the "No token" count (`counts.none`) includes them; the badge of an expired user still reads "Expired"

#### Scenario: Masked token not known
- **WHEN** an Owner sees a user with an active token that the sent log does not list
- **THEN** the token cell says "Hidden"

#### Scenario: Admin role, blocked on API
- **WHEN** the signed-in admin has the role `admin` (`GET /admin/token-log` is owner-only and answers 403 `ADMIN_ROLE_REQUIRED`)
- **THEN** the sent log is not asked for and every active token cell says "Hidden"; **Blocked on API** until the user list carries the masked token itself

### Requirement: Search and filter
The system SHALL give the Users page a search ("Search name or email") and a segmented "Filter by token" with All, Active token, No token and Revoked, each with the API's count. Searching and filtering ask the API (`q`, `filter`); search waits 250 ms after typing. "No token" also lists expired tokens.

#### Scenario: Controls
- **WHEN** the toolbar is drawn
- **THEN** the search is a 44px field with a search icon (flexible, at most 360px, visually hidden label "Search users"), and the filter is a `role="group"` named "Filter by token" (`WSegmented`: padding 4, radius 12, 40px buttons)

#### Scenario: Filter
- **WHEN** the admin picks Revoked
- **THEN** the list asks `GET /admin/users?filter=revoked` and shows only revoked users

#### Scenario: No match
- **WHEN** nothing matches
- **THEN** "No users match", "Try another name or email, or clear the filter." and "Clear search", which resets the search and the filter

#### Scenario: No users at all
- **WHEN** there are no users
- **THEN** the empty state shows the "No users yet" illustration (planned on the Icons board; built here), "No users yet" and "Add user" (an addition: the boards have no such state)

### Requirement: Add user
The system SHALL open a modal (max 460px) from "+ Add user" that checks, in this order, and shows the first problem in an amber alert: "Enter a name.", "Enter a valid email address.", "Pick at least one app." The API's own message (for example "A user with this email already exists.") shows in the same alert. The user is created with `POST /admin/users {name, email, appIds}`, never with `sendToken`.

#### Scenario: Fields
- **WHEN** the modal opens
- **THEN** it has "Full name", "Email" (hint "Required. They sign in with this email plus their passcode."), "Apps they can sign in to" (one checkbox per app, all checked), a shaded checkbox "Generate a token now" (checked), and Cancel / "Add user"

#### Scenario: Add with a token
- **WHEN** a valid user is added with "Generate a token now" on
- **THEN** "Adding user…" shows, `POST /admin/users {name, email, appIds}` runs without `sendToken`, then `POST /admin/users/:id/tokens` runs, and the token modal opens with the returned token
- **AND** `sendToken` is never sent, because with it the API emails the token at once and drops the held code, so the modal's "Send by email" would then answer 409 `UNPROCESSABLE` "Generate a token first."

#### Scenario: Token step fails after the user is created
- **WHEN** `POST /admin/users` succeeds and `POST /admin/users/:id/tokens` then fails
- **THEN** the modal closes, the list reloads with the new user, and an error toast shows the API's message so the admin can pick "Generate token" on the row

#### Scenario: Add without a token
- **WHEN** "Generate a token now" is off
- **THEN** the toast says "{name} added." and the list reloads

#### Scenario: Duplicate email
- **WHEN** `POST /admin/users` answers 422 `UNPROCESSABLE` "A user with this email already exists."
- **THEN** the modal stays open with that message and the fields kept

### Requirement: Generate token
The system SHALL call `POST /admin/users/:id/tokens` with no body from "Generate token" (no active token) or "New token" (active token), showing "Generating token…", then show the returned token once (max 520px). The API applies the saved token lifetime; the page does not read `GET /admin/settings`, which is owner-only. When the API says a token was `replaced`, an amber note adds "The previous token for this user no longer works."

#### Scenario: Token modal
- **WHEN** a token is generated for Linh Tran
- **THEN** the modal shows "Token for Linh Tran", "{email} · expires after {lifetime}", the 20 emojis as a 10 × 2 grid, "This is the only time the full token is shown. Send it now or copy it somewhere safe.", "Copy token" and a primary "Send by email"

#### Scenario: New token replaces the old one
- **WHEN** the admin picks "New token" for a user with an active token and the API answers `replaced: true`
- **THEN** the modal shows the new token and the replaced note, and the row's expiry restarts

#### Scenario: Copy
- **WHEN** the admin picks "Copy token"
- **THEN** the toast says "Token copied.", or "Could not copy. Select the token manually." when the clipboard is not available (see `feedback-ui`)

#### Scenario: Lifetime from the answer
- **WHEN** `POST /admin/users/:id/tokens` answers 200 with an `expiresAt` 24 hours after the request
- **THEN** the modal says "expires after 24 hours" (the time from now to `expiresAt`, rounded to the nearest of 15 minutes, 1 hour and 24 hours), for an Owner and an Admin alike

### Requirement: Send by email
The system SHALL call `POST /admin/users/:id/tokens/send {channel:"email"}` from "Send by email", showing "Sending token…", then close the modal with the toast "Token sent to {email}." On failure the modal stays open with the API's message in its alert so the admin can still copy the token.

#### Scenario: Sent
- **WHEN** sending succeeds
- **THEN** the modal closes, the toast confirms, and the row shows the masked token for an Owner (from `GET /admin/token-log`) and "Hidden" for an Admin-role session

#### Scenario: Code no longer held
- **WHEN** `POST /admin/users/:id/tokens/send` answers 409 `UNPROCESSABLE` "Generate a token first." (the API holds a new token for 10 minutes)
- **THEN** the modal stays open with that message, and "Copy token" still works

#### Scenario: Mail down
- **WHEN** `POST /admin/users/:id/tokens/send` answers 502 `MAIL_FAILED` "We couldn't send the email. Copy the token instead."
- **THEN** the modal stays open with that message, and "Copy token" still works

### Requirement: Revoke token
The system SHALL confirm "Revoke" (only on rows with an active token, red outline) with "Revoke token for {name}?", "Token {masked} stops working right away. Anyone signed in with it is signed out of every app. You can generate a new token later.", "Keep token" / red "Revoke token". Confirming calls `DELETE /admin/users/:id/tokens/active` with "Revoking token…", then the toast "Token for {name} revoked."

#### Scenario: Revoked
- **WHEN** the admin confirms and `DELETE /admin/users/:id/tokens/active` answers 200
- **THEN** the row shows "Revoked" and offers "Generate token"

#### Scenario: Already gone
- **WHEN** `DELETE /admin/users/:id/tokens/active` answers 409 `UNPROCESSABLE` "This user has no active token."
- **THEN** an error toast shows that message and the list reloads

### Requirement: Exact values
The page SHALL match the Users boards: table text 14, head 600 on `TABLE_HEAD` in `INK_SOFT`, inline buttons 40px, badges 12/600 on radius 999, table min-width 900 on phones. The masked token is 18px with letter-spacing 2 in the table and 16px in the revoke dialog.

#### Scenario: Pixel check
- **WHEN** the page is compared with board "1 · Users list" at 1360px
- **THEN** sizes, colours and copy match

#### Scenario: Filter count pills
- **WHEN** a filter is on
- **THEN** its count pill is tinted (All `ACCENT_SOFT` / `ACCENT_DEEP`, Active token `SUCCESS_SOFT` / `SUCCESS`, No token `NEUTRAL` / `INK_SOFT`, Revoked `DANGER_SOFT` / `DANGER`), and the others are white with `INK_SOFT` text
