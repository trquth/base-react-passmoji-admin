## ADDED Requirements

### Requirement: Settings page
The Settings page (Owners only, see `admin-accounts`; API sync 12-08) SHALL be titled "Settings" with "How tokens, auto-blocking and admin sign-in work, and who can open Passmoji Admin. Each section saves on its own.", load `GET /admin/settings`, and show cards (max width 880) each with its own "Save" in a footer. A card's Save is enabled only while that card has unsaved changes. A failed save keeps the changes and shows the API's message.

#### Scenario: Save one card
- **WHEN** the admin changes the token lifetime and saves
- **THEN** only `PUT /admin/settings/tokens` is sent and the other cards keep their unsaved changes

#### Scenario: Nothing changed
- **WHEN** a card has no changes
- **THEN** its Save is disabled (an addition: the boards always show it enabled; design sync 12-08)

#### Scenario: Deep link
- **WHEN** the admin follows "Edit rules" from Security
- **THEN** the page opens scrolled to the Auto-block rules card

### Requirement: Tokens card
The Tokens card (`#tokens`) SHALL have "Applies to tokens generated from now on.", a "Token lifetime" select (15 minutes, 1 hour, 24 hours; hint "A token stops working this long after it is generated."), and read-only "Token format: 20 emojis from a set of 30", "Fixed, so every app can read it." Saving shows "Saving token settings…" and the toast "Token settings saved."

#### Scenario: Change lifetime
- **WHEN** the admin saves 24 hours
- **THEN** tokens generated afterwards say "expires after 24 hours"; existing tokens keep their expiry

### Requirement: Auto-block rules card
The Auto-block rules card (`#security`) SHALL have "Trusted IPs are never blocked. Changes apply to new failed attempts.", "Block after" (3, 5, 10 failed attempts), "Counted within" (5 min, 15 min, 1 hour), "Block for" (15 min, 1 hour, 24 hours), and the checkbox "Double the block time each time the same IP is blocked again". Saving sends `PUT /admin/settings/auto-block {attempts, window, block, escalate}` with "Saving rules…" and the toast "Auto-block rules saved." (API sync 12-08)

#### Scenario: Saved rules reach Security
- **WHEN** the admin saves 3 attempts
- **THEN** the Security banner and the "Watching · n of 3" badges use 3

### Requirement: Admin account card
The Admin account card (`#admin`) SHALL have "Only affects your own sign-in to Passmoji Admin.", "Sign out after inactivity" (15 min, 30 min, 1 hour, Never) showing the signed-in admin's own saved value (`sessionInactivity`; each admin has their own), and "Admin passcode" with "Make a new admin passcode" and the hint "Your current passcode stops working once you make a new one." Saving shows "Saving settings…" and the toast "Admin account settings saved."

#### Scenario: Save inactivity
- **WHEN** the admin saves 15 minutes
- **THEN** `PUT /admin/settings/session {inactivity: "15m"}` is sent and only this admin's sign-out time changes (API sync 12-08)

#### Scenario: Value from the API
- **WHEN** the API's inactivity is 1 hour
- **THEN** the select shows 1 hour, whatever the board's default

### Requirement: New admin passcode
"Make a new admin passcode" SHALL confirm first, then call `POST /admin/settings/admin-passcode {confirm:true}` with "Making a new passcode…" and show the new passcode once (see `feedback-ui`).

#### Scenario: Confirm
- **WHEN** the admin picks "Make a new admin passcode"
- **THEN** the confirm says "Make a new admin passcode?", "Your current passcode stops working right away. You stay signed in on this device, but every other device is signed out.", with Cancel / "Make new passcode"

#### Scenario: New passcode
- **WHEN** the admin confirms
- **THEN** the modal shows "Your new admin passcode", "Save it somewhere safe before you close this.", the 20-emoji grid, "This is the only time the full passcode is shown.", "Copy passcode" and "I've saved it" (no X); this tab stays signed in, and the old passcode no longer signs in

#### Scenario: Copy
- **WHEN** the admin picks "Copy passcode"
- **THEN** the toast says "Passcode copied.", or "Could not copy. Select the passcode manually." when the clipboard is not available (design sync 12-08)

### Requirement: Exact values
The page SHALL match the Settings boards: card radius 14, padding 20, footer with a `BORDER` top rule, selects 44px.

#### Scenario: Pixel check
- **WHEN** the page is compared with board "1 · Settings" at 1360px
- **THEN** the Tokens, Auto-block rules and Admin account cards match in size, colour and copy
