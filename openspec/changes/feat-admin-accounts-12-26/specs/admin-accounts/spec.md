## ADDED Requirements

### Requirement: Admins list
The Settings page SHALL show an "Admins" card (`#admins`) to Owners with "People who can sign in to Passmoji Admin. They sign in with their email and their own admin passcode.", "+ Add admin", a table of admins from `GET /admin/admins` (`[{id, name, email, role, lastSignInAt, you}]`) and a legend of the two roles.

#### Scenario: Table and legend
- **WHEN** an Owner opens Settings
- **THEN** the table has Admin (32px avatar, name, email), Role ("Owner" solid navy, "Admin" soft), Last sign-in and Actions (red-outline "Remove" with `aria-label="Remove {name} as admin"`), and the legend says "Owner: Everything: users, apps, security, settings, and adding or removing admins." and "Admin: Users, plus their own sign-out time and passcode in Settings. Can't open Apps or Security." (proposed copy; the board's line says the role can't open Settings)

#### Scenario: Own row
- **WHEN** the signed-in Owner looks at the list
- **THEN** the row with `you: true` says "(you)" after the name and "Can't remove yourself" (muted 13) instead of Remove

#### Scenario: Last sign-in
- **WHEN** `lastSignInAt` is within the last minute, two days ago, or null
- **THEN** the cell says "Now", "2 days ago" or "Never"

#### Scenario: Exact values
- **WHEN** the card is compared with board "1 · Settings"
- **THEN** the table sits in a 12px-radius bordered box, min-width 620, head on `TABLE_HEAD` with padding 10/16; the Owner avatar and badge are `ACCENT` with white text, the Admin ones `ACCENT_SOFT` with `ACCENT` text; the legend items are on `GROUND`, radius 10

### Requirement: Add admin
The system SHALL open a three-step modal from "+ Add admin": details, confirm with your own passcode, then the new admin's passcode shown once. Errors in these modals show in a **red** alert (`DANGER` on `DANGER_SOFT`), unlike the amber form alerts elsewhere.

#### Scenario: Step 1, details
- **WHEN** the modal opens
- **THEN** it shows "They get their own admin passcode.", "Full name", "Email" (hint "Required. They sign in to Passmoji Admin with this email."), "Role" radio cards (Admin, selected: "Users only: add users, generate and revoke tokens."; Owner: "Everything, including adding and removing admins."; the selected card has a 2px `ACCENT` border on `GROUND`) and Cancel / "Continue"

#### Scenario: Step 1, checks
- **WHEN** the admin picks Continue
- **THEN** the page checks, in this order, "Enter a name.", "Enter a valid email address." and "This email is already an admin." (against the loaded list), and shows the first problem without calling the API

#### Scenario: Step 2, confirm
- **WHEN** the details are valid
- **THEN** it shows the 56px shield illustration, "Make {name} an admin?" (or "an owner?"), "{email} · {role description}", "Your passcode" (password field, 18px; hint "Only the owner can change who has admin access."; empty: "Enter your passcode to continue.") and Back / "Add admin"

#### Scenario: Added
- **WHEN** the Owner confirms with their passcode
- **THEN** `POST /admin/admins {name, email, role, ownerPasscode}` runs with "Adding admin…", answers 200 `{admin, passcode}`, step 3 shows the returned passcode once, and the list reloads with the new row

#### Scenario: Step 3, shown once
- **WHEN** the admin is created
- **THEN** it shows "Admin passcode for {name}", "{email} · {Role}", the 20-emoji grid, "This is the only time the full passcode is shown. They sign in with {email} and this passcode.", "Copy passcode" / "Send by email", and no X (see `feedback-ui`; the copy toast says "Passcode copied." or "Could not copy. Select the passcode manually.")

#### Scenario: Wrong own passcode
- **WHEN** `POST /admin/admins` answers 401 `INVALID_CREDENTIALS` "That passcode is not right." with `attemptsLeft`
- **THEN** step 2 stays open with that message and the attempts left, the field is cleared, and nothing is created
- **AND** the session is kept: this 401 is not a sign-out (a wrong owner passcode counts as a failed sign-in for the IP)

#### Scenario: Too many attempts
- **WHEN** `POST /admin/admins` answers 429 `TOO_MANY_ATTEMPTS` "Sign-in is paused for a while." with `retryAfterSeconds` (a number, or `null` for a permanent block)
- **THEN** step 2 shows that message with "Try again in {wait}." (left out when `retryAfterSeconds` is `null`), disables "Add admin", and nothing is created

#### Scenario: Email taken on the server
- **WHEN** `POST /admin/admins` answers 422 `EMAIL_TAKEN` "An admin with this email already exists."
- **THEN** the modal goes back to step 1 with that message and the fields kept

### Requirement: Send a new admin's passcode
The system SHALL call `POST /admin/admins/:id/passcode/send` from "Send by email" with "Sending passcode…" (an addition, after Users' "Sending token…"), then close the modal with the toast "Passcode sent to {email}.".

#### Scenario: Sent
- **WHEN** `POST /admin/admins/:id/passcode/send` answers 200 "Passcode sent to {email}."
- **THEN** the modal closes with the toast "Passcode sent to {email}."

#### Scenario: Too late
- **WHEN** `POST /admin/admins/:id/passcode/send` answers 409 `UNPROCESSABLE` "This passcode can no longer be sent. Copy it instead." (the API holds a new passcode for 10 minutes)
- **THEN** the modal stays open with that message in its red alert so the Owner can still copy the passcode

#### Scenario: Mail down
- **WHEN** `POST /admin/admins/:id/passcode/send` answers 502 `MAIL_FAILED` "We couldn't send the email. Copy the passcode instead."
- **THEN** the modal stays open with that message in its red alert so the Owner can still copy the passcode

### Requirement: Remove admin
The system SHALL confirm "Remove" in an `alertdialog` (max 460px, red action) that asks for the Owner's own passcode. Confirming calls `DELETE /admin/admins/:id {ownerPasscode}` with "Removing admin…", then the toast "{name} is no longer an admin." Errors show in the modal's red alert.

#### Scenario: Confirm copy
- **WHEN** the Owner picks "Remove" on a row
- **THEN** the modal shows "Remove {name} as admin?", "They're signed out of Passmoji Admin right away and their admin passcode stops working. If they also use your apps as a user, that account and its tokens keep working.", the "Your passcode" field, and "Keep admin" / red "Remove admin"

#### Scenario: Removed
- **WHEN** the Owner confirms with their passcode and `DELETE /admin/admins/:id` answers 204
- **THEN** the row leaves the list and that admin's next call is answered 401 `UNAUTHORIZED`

#### Scenario: Refused
- **WHEN** `DELETE /admin/admins/:id` answers 401 `INVALID_CREDENTIALS` "That passcode is not right.", 422 `CANNOT_REMOVE_SELF` "You can't remove yourself." or 404 `ADMIN_NOT_FOUND` "Admin not found."
- **THEN** the modal shows that message and the session is kept; on `INVALID_CREDENTIALS` the field is cleared, and on `ADMIN_NOT_FOUND` the list reloads

#### Scenario: Too many attempts
- **WHEN** `DELETE /admin/admins/:id` answers 429 `TOO_MANY_ATTEMPTS` "Sign-in is paused for a while." with `retryAfterSeconds`
- **THEN** the modal shows that message with "Try again in {wait}." (left out when `retryAfterSeconds` is `null`), disables "Remove admin", and the admin is kept

### Requirement: Role limits
The system SHALL show an Admin-role account (role `admin`) only Users and Settings in the sidebar, and on Settings only the Admin account card (see `admin-settings`). Opening `/apps` or `/security` shows "You can't open this page" with "Only an owner can manage apps and security." and a link to Users, without calling those routes. A 403 `ADMIN_ROLE_REQUIRED` from any call shows the same state. The "can't open" state is an addition: the boards do not draw it.

#### Scenario: Admin opens Apps
- **WHEN** an Admin-role account types `/apps`
- **THEN** they see the "can't open" state and `GET /admin/apps` is not called

#### Scenario: Admin opens Settings
- **WHEN** an Admin-role account opens `/settings`
- **THEN** only the Admin account card shows, and neither `GET /admin/settings` nor `GET /admin/admins` is called

#### Scenario: Owner-only routes
- **WHEN** an Admin-role account calls `/admin/apps*` (except `GET /admin/apps/options`), `/admin/security/*`, `GET /admin/settings`, `PUT /admin/settings/tokens`, `PUT /admin/settings/auto-block`, `/admin/admins*` or `GET /admin/token-log`
- **THEN** the API answers 403 `ADMIN_ROLE_REQUIRED` "Only the owner can open this part of Passmoji Admin."

#### Scenario: Role changed while signed in
- **WHEN** a call answers 403 `ADMIN_ROLE_REQUIRED`
- **THEN** the page shows the "can't open" state, and the session is kept

### Requirement: Signed-in admin
The system SHALL, after sign-in and when a stored session is restored, load `GET /admin/me` (`{id, name, email, role}`), keep it in `auth.store`, and show the name and initial in the sidebar footer.

#### Scenario: Name in the footer
- **WHEN** Linh Tran signs in
- **THEN** the footer shows "Linh Tran" and the avatar "L"

#### Scenario: Loading
- **WHEN** `GET /admin/me` has not answered yet
- **THEN** the footer shows "Admin" and "A", and the nav waits for the role before showing Apps, Security and Settings

### Requirement: Passcodes and tokens in one shape
The system SHALL normalise every one-time emoji code in one place before showing it: admin passcodes arrive as one string (`POST /admin/admins` → `passcode`, `POST /admin/settings/admin-passcode` → `passcode`) and user tokens as an array of 20 emojis (`POST /admin/users/:id/tokens` → `token`). Both become the same 20-item array for `WEmojiGrid` and the copy button.

#### Scenario: Passcode string
- **WHEN** `POST /admin/admins` answers 200 with `passcode` as a 20-emoji string
- **THEN** the grid shows 20 cells and "Copy passcode" copies the 20 emojis with no separators

#### Scenario: Token array
- **WHEN** `POST /admin/users/:id/tokens` answers 200 with `token` as an array of 20 emojis
- **THEN** the grid and the copy button behave the same way

#### Scenario: New admin passcode string
- **WHEN** `POST /admin/settings/admin-passcode` answers 200 with `passcode` as a 20-emoji string
- **THEN** the "Your new admin passcode" modal shows 20 cells, and "Copy passcode" copies the string with no separators

#### Scenario: Created admin has no sign-in data
- **WHEN** `POST /admin/admins` answers 201 with `admin: {id, name, email, role}` (no `lastSignInAt`, no `you`)
- **THEN** the app treats the admin as "Never" signed in and not "you", and refetches `GET /admin/admins` for the table
