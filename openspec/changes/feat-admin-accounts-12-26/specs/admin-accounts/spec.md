## ADDED Requirements

### Requirement: Admins list
Settings SHALL show an "Admins" card (`#admins`) to Owners with "People who can sign in to Passmoji Admin. They sign in with their email and their own admin passcode.", "+ Add admin", a table of admins from `GET /admin/admins` (`[{id, name, email, role, lastSignInAt, you}]`) and a legend of the two roles (API sync 12-08: no longer blocked).

#### Scenario: Table and legend
- **WHEN** an Owner opens Settings
- **THEN** the table has Admin (32px avatar, name, email), Role ("Owner" solid navy, "Admin" soft), Last sign-in and Actions (red "Remove"), and the legend says "Owner: Everything: users, apps, security, settings, and adding or removing admins." and "Admin: Users only: add users, generate and revoke tokens. Can't open Apps, Security or Settings."

#### Scenario: Own row
- **WHEN** the signed-in Owner looks at the list
- **THEN** the row with `you: true` says "(you)" after the name and "Can't remove yourself" (muted 13) instead of Remove

#### Scenario: Last sign-in
- **WHEN** `lastSignInAt` is within the last minute, two days ago, or null
- **THEN** the cell says "Now", "2 days ago" or "Never"

#### Scenario: Exact values
- **WHEN** the card is compared with board "1 · Settings"
- **THEN** the table sits in a 12px-radius bordered box, min-width 620, head on `TABLE_HEAD` with padding 10/16; the Owner avatar and badge are `ACCENT` with white text, the Admin ones `ACCENT_SOFT` with `ACCENT` text; the legend items are on `GROUND`, radius 10 (design sync 12-08)

### Requirement: Add admin
"+ Add admin" SHALL open a three-step modal: details, confirm with your own passcode, then the new admin's passcode shown once. Errors in these modals show in a **red** alert (`DANGER` on `DANGER_SOFT`), unlike the amber form alerts elsewhere (design sync 12-08).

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
- **THEN** `POST /admin/admins {name, email, role, ownerPasscode}` runs with "Adding admin…", step 3 shows the returned passcode once, and the list reloads with the new row

#### Scenario: Step 3, shown once
- **WHEN** the admin is created
- **THEN** it shows "Admin passcode for {name}", "{email} · {Role}", the 20-emoji grid, "This is the only time the full passcode is shown. They sign in with {email} and this passcode.", "Copy passcode" / "Send by email", and no X

#### Scenario: Wrong own passcode
- **WHEN** the API answers `INVALID_CREDENTIALS` ("That passcode is not right.") with `attemptsLeft`
- **THEN** step 2 stays open with that message and the attempts left, the field is cleared, and nothing is created

#### Scenario: Too many attempts
- **WHEN** the API answers `TOO_MANY_ATTEMPTS`
- **THEN** step 2 shows the API's message and nothing is created

#### Scenario: Email taken on the server
- **WHEN** the API answers `EMAIL_TAKEN` ("An admin with this email already exists.")
- **THEN** the modal goes back to step 1 with that message and the fields kept

### Requirement: Send a new admin's passcode
"Send by email" SHALL call `POST /admin/admins/:id/passcode/send` with "Sending passcode…" (an addition, after Users' "Sending token…"), then close the modal with the toast "Passcode sent to {email}." (API sync 12-08).

#### Scenario: Too late or mail down
- **WHEN** the API answers 409 "This passcode can no longer be sent. Copy it instead." or `MAIL_FAILED` "We couldn't send the email. Copy the passcode instead."
- **THEN** the modal stays open with that message so the Owner can still copy the passcode

### Requirement: Remove admin
"Remove" SHALL confirm with "Remove {name} as admin?", "They're signed out of Passmoji Admin right away and their admin passcode stops working. If they also use your apps as a user, that account and its tokens keep working.", the "Your passcode" field, "Keep admin" / red "Remove admin". Confirming calls `DELETE /admin/admins/:id {ownerPasscode}` with "Removing admin…", then the toast "{name} is no longer an admin." Errors show in the modal's red alert (API sync 12-08).

#### Scenario: Removed
- **WHEN** the Owner confirms with their passcode
- **THEN** the row leaves the list and that admin's next call is answered 401

#### Scenario: Refused
- **WHEN** the API answers `INVALID_CREDENTIALS`, `CANNOT_REMOVE_SELF` ("You can't remove yourself.") or `ADMIN_NOT_FOUND`
- **THEN** the modal shows the API's message; on `ADMIN_NOT_FOUND` the list reloads

### Requirement: Role limits
An Admin (role `admin`) SHALL see only Users in the sidebar. Opening `/apps`, `/security` or `/settings` shows "You can't open this page" with "Only an owner can manage apps, security and settings." and a link to Users, without calling those routes. A `403 ADMIN_ROLE_REQUIRED` from any call shows the same state (API sync 12-08). The "can't open" state is an addition: the boards do not draw it.

#### Scenario: Admin opens Apps
- **WHEN** an Admin types `/apps`
- **THEN** they see the "can't open" state and no apps are loaded

#### Scenario: Role changed while signed in
- **WHEN** a call answers `403 ADMIN_ROLE_REQUIRED`
- **THEN** the page shows the "can't open" state, and the session is kept

### Requirement: Signed-in admin
After sign-in, and when a stored session is restored, the system SHALL load `GET /admin/me` (`{id, name, email, role}`), keep it in `auth.store`, and show the name and initial in the sidebar footer (API sync 12-08).

#### Scenario: Name in the footer
- **WHEN** Linh Tran signs in
- **THEN** the footer shows "Linh Tran" and the avatar "L"

#### Scenario: Loading
- **WHEN** `GET /admin/me` has not answered yet
- **THEN** the footer shows "Admin" and "A", and the nav waits for the role before showing Apps, Security and Settings
