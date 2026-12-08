## ADDED Requirements

### Requirement: Admins list
**Blocked on API.** Settings SHALL show an "Admins" card (`#admins`) to Owners with "People who can sign in to Passmoji Admin. They sign in with their email and their own admin passcode.", "+ Add admin", a table of admins and a legend of the two roles.

#### Scenario: Table and legend
- **WHEN** an Owner opens Settings
- **THEN** the table has Admin (avatar, name, email), Role ("Owner" solid navy, "Admin" soft), Last sign-in and Actions (red "Remove"), and the legend says "Owner: Everything: users, apps, security, settings, and adding or removing admins." and "Admin: Users only: add users, generate and revoke tokens. Can't open Apps, Security or Settings."

#### Scenario: Own row
- **WHEN** the signed-in Owner looks at the list
- **THEN** their row says "(you)" and "Can't remove yourself" instead of Remove

### Requirement: Add admin
**Blocked on API.** "+ Add admin" SHALL open a three-step modal: details, confirm with your own passcode, then the new admin's passcode shown once.

#### Scenario: Step 1, details
- **WHEN** the modal opens
- **THEN** it shows "They get their own admin passcode.", "Full name", "Email" (hint "Required. They sign in to Passmoji Admin with this email."), "Role" radio cards (Admin, selected: "Users only: add users, generate and revoke tokens."; Owner: "Everything, including adding and removing admins.") and Cancel / "Continue", with the errors "Enter a name.", "Enter a valid email address.", "This email is already an admin."

#### Scenario: Step 2, confirm
- **WHEN** the details are valid
- **THEN** it shows "Make {name} an admin?" (or "an owner?"), "{email} · {role description}", "Your passcode" (hint "Only the owner can change who has admin access."; empty: "Enter your passcode to continue.") and Back / "Add admin", loading "Adding admin…"

#### Scenario: Step 3, shown once
- **WHEN** the admin is created
- **THEN** it shows "Admin passcode for {name}", "{email} · {Role}", the 20-emoji grid, "This is the only time the full passcode is shown. They sign in with {email} and this passcode.", "Copy passcode" / "Send by email" (toast "Passcode sent to {email}.")

#### Scenario: Wrong own passcode
- **WHEN** the Owner enters a wrong passcode at step 2
- **THEN** step 2 stays open with the API's message and nothing is created

#### Scenario: Added
- **WHEN** step 2 succeeds
- **THEN** step 3 shows the new admin's passcode once and the list gains the row

### Requirement: Remove admin
**Blocked on API.** "Remove" SHALL confirm with "Remove {name} as admin?", "They're signed out of Passmoji Admin right away and their admin passcode stops working. If they also use your apps as a user, that account and its tokens keep working.", the "Your passcode" field, "Keep admin" / red "Remove admin", loading "Removing admin…", toast "{name} is no longer an admin."

#### Scenario: Removed
- **WHEN** the Owner confirms with their passcode
- **THEN** the row leaves the list and that admin's sessions end

### Requirement: Role limits
**Blocked on API.** An Admin (not Owner) SHALL see only Users in the sidebar. Opening `/apps`, `/security` or `/settings` shows "You can't open this page" with "Only an owner can manage apps, security and settings." and a link to Users. A `403` from the API on those routes shows the same.

#### Scenario: Admin opens Apps
- **WHEN** an Admin types `/apps`
- **THEN** they see the "can't open" state and no apps are loaded

### Requirement: Signed-in admin
**Blocked on API.** After sign-in the system SHALL load the admin's name, email and role, show the name and initial in the sidebar footer, and send the email with the passcode on admin sign-in.

#### Scenario: Name in the footer
- **WHEN** Linh Tran signs in
- **THEN** the footer shows "Linh Tran" and the avatar "L"
