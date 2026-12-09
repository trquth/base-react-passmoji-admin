## ADDED Requirements

### Requirement: Settings page
The system SHALL title the Settings page "Settings" and show one card per section, each saving on its own. An Owner sees, in this order, Tokens, Auto-block rules, Admin account and Admins (`admin-accounts`), loaded from `GET /admin/settings`. While loading the cards show skeletons; on failure, the error and a Retry button. A card's Save is enabled only while that card has unsaved changes. A failed save keeps the changes and shows the API's message.

#### Scenario: Owner header
- **WHEN** an Owner opens Settings
- **THEN** the header says "Settings" and "How tokens, auto-blocking and admin sign-in work, and who can open Passmoji Admin. Each section saves on its own.", and `GET /admin/settings` is called

#### Scenario: Card layout
- **WHEN** a card is drawn
- **THEN** it has a header (h2 17/600 and a 14px muted sentence), fields in a grid (`auto-fit`, min 200–220px, gap 16), and a footer under a `BORDER` rule with its own 44px right-aligned "Save", in a page column at most 880px wide

#### Scenario: Save one card
- **WHEN** the Owner changes the token lifetime and saves
- **THEN** only `PUT /admin/settings/tokens` is sent and the other cards keep their unsaved changes

#### Scenario: Nothing changed
- **WHEN** a card has no changes
- **THEN** its Save is disabled (an addition: the boards always show it enabled)

#### Scenario: Deep link
- **WHEN** the Owner follows "Edit rules" from Security
- **THEN** the page opens scrolled to the Auto-block rules card

### Requirement: Reduced Settings for the Admin role
The system SHALL show an Admin-role account a Settings page with only the Admin account card, loaded from `GET /admin/me/settings` (`{sessionInactivity}`). It SHALL NOT call `GET /admin/settings`, `PUT /admin/settings/tokens`, `PUT /admin/settings/auto-block` or `GET /admin/admins`, which answer 403 `ADMIN_ROLE_REQUIRED` to that role.

#### Scenario: Admin role opens Settings
- **WHEN** an Admin-role account opens `/settings`
- **THEN** the header says "Settings" and "How you sign in to Passmoji Admin." (proposed copy for review; the boards draw only the Owner's page), `GET /admin/me/settings` is called, and only the Admin account card shows

#### Scenario: Admin role saves inactivity
- **WHEN** an Admin-role account saves 1 hour
- **THEN** `PUT /admin/settings/session {inactivity: "1h"}` answers 200 "Admin account settings saved." and the toast says "Admin account settings saved."

#### Scenario: Admin role makes a new passcode
- **WHEN** an Admin-role account confirms "Make a new admin passcode"
- **THEN** `POST /admin/settings/admin-passcode {confirm: true}` answers 200 with the new passcode, shown once as for an Owner

### Requirement: Tokens card
The system SHALL give Owners a Tokens card (`#tokens`) with "Applies to tokens generated from now on." and a "Token lifetime" select (15 minutes, 1 hour, 24 hours; hint "A token stops working this long after it is generated."). There is no "Token format" row: tokens are always 20 emojis and there is nothing to set (the board still draws the row). Saving shows "Saving token settings…" and the toast "Token settings saved."

#### Scenario: Change lifetime
- **WHEN** the Owner saves 24 hours and `PUT /admin/settings/tokens {lifetime: "24h"}` answers 200 "Token settings saved."
- **THEN** tokens generated afterwards say "expires after 24 hours"; existing tokens keep their expiry

#### Scenario: No token format row
- **WHEN** the Tokens card is drawn
- **THEN** it has the lifetime select only, and no "Token format" row

### Requirement: Auto-block rules card
The system SHALL give Owners an Auto-block rules card (`#security`) with "Trusted IPs are never blocked. Changes apply to new failed attempts.", "Block after" (3, 5, 10 failed attempts), "Counted within" (5 min, 15 min, 1 hour), "Block for" (15 min, 1 hour, 24 hours), and the checkbox "Double the block time each time the same IP is blocked again". Saving sends `PUT /admin/settings/auto-block {attempts, window, block, escalate}` with "Saving rules…" and the toast "Auto-block rules saved."

#### Scenario: Saved rules reach Security
- **WHEN** the Owner saves 3 attempts and `PUT /admin/settings/auto-block` answers 200 "Auto-block rules saved."
- **THEN** the Security banner and the "Watching · n of 3" badges use 3

### Requirement: Admin account card
The system SHALL give both roles an Admin account card (`#admin`) with "Only affects your own sign-in to Passmoji Admin.", "Sign out after inactivity" (15 minutes, 30 minutes, 1 hour, Never) showing the signed-in admin's own saved value (`sessionInactivity`), and "Admin passcode" with a "Make a new admin passcode" button. Saving shows "Saving settings…" and the toast "Admin account settings saved."

#### Scenario: Passcode row
- **WHEN** the card is drawn
- **THEN** "Make a new admin passcode" is a 44px secondary button with the key icon and the hint "Your current passcode stops working once you make a new one."

#### Scenario: Save inactivity
- **WHEN** the admin saves 15 minutes
- **THEN** `PUT /admin/settings/session {inactivity: "15m"}` answers 200 "Admin account settings saved." and only this admin's sign-out time changes

#### Scenario: Value from the API
- **WHEN** the admin's own `sessionInactivity` is `1h` (from `GET /admin/settings` for an Owner, `GET /admin/me/settings` for an Admin-role account)
- **THEN** the select shows 1 hour, whatever the board's default

### Requirement: New admin passcode
The system SHALL confirm "Make a new admin passcode" first (a navy action in an `alertdialog`), then call `POST /admin/settings/admin-passcode {confirm:true}` with "Making a new passcode…" and show the new passcode once (see `feedback-ui`). Both roles may do this; it changes only the caller's passcode.

#### Scenario: Confirm
- **WHEN** the admin picks "Make a new admin passcode"
- **THEN** the confirm says "Make a new admin passcode?", "Your current passcode stops working right away. You stay signed in on this device, but every other device is signed out.", with Cancel / "Make new passcode"

#### Scenario: New passcode
- **WHEN** the admin confirms and `POST /admin/settings/admin-passcode` answers 200 `{passcode, message: "This is the only time the full passcode is shown."}`
- **THEN** the modal shows "Your new admin passcode", "Save it somewhere safe before you close this.", the 20-emoji grid, "This is the only time the full passcode is shown.", "Copy passcode" and "I've saved it" (no X); this tab stays signed in, and the old passcode no longer signs in

#### Scenario: Copy
- **WHEN** the admin picks "Copy passcode"
- **THEN** the toast says "Passcode copied.", or "Could not copy. Select the passcode manually." when the clipboard is not available

### Requirement: Exact values
The page SHALL match the Settings boards: card radius 14, padding 20 and gap 16, footer with a `BORDER` top rule, selects 44px with `BORDER_INPUT` borders and 15px text. The board's read-only "Token format" box is not built.

#### Scenario: Pixel check
- **WHEN** the page is compared with board "1 · Settings" at 1360px
- **THEN** the Tokens, Auto-block rules and Admin account cards match in size, colour and copy, except the missing "Token format" row (known deviation)
