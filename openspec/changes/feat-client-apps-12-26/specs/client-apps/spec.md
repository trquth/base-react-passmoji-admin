## ADDED Requirements

### Requirement: Apps list
The Apps page is for Owners only (see `admin-accounts`' role limits; the API answers `403 ADMIN_ROLE_REQUIRED` to other roles; API sync 12-08). It SHALL be titled "Supported apps" with "Apps that let people sign in with Passmoji. Turn sign-in on or off, manage keys and redirect addresses." and "+ Add app", show the summary "{n} apps · sign-in on for {x}, off for {y}", and list `GET /admin/apps` as cards in a grid (`auto-fill, minmax(340px, 1fr)`).

#### Scenario: Card
- **WHEN** an app is listed
- **THEN** its card shows a 44px letter tile (navy when on, `DISABLED_TILE` when off), the name, the platform, a switch (`aria-label="Sign-in with Passmoji for {name}"`), a badge "Sign-in on" (green) or "Sign-in off" (grey), "Client ID" in mono on `GROUND` with a copy button, "Redirect address" with the link icon in mono, "Can read" chips ("Basic profile", "Email"), "New secret" and a red "Remove"

#### Scenario: Demo data
- **WHEN** the page loads from the demo-seeded API
- **THEN** it shows "3 apps · sign-in on for 3, off for 0" and cards for Dicto., Lexigram990 and PicLingo

#### Scenario: Copy Client ID
- **WHEN** the admin copies a Client ID
- **THEN** the toast says "Client ID copied.", or "Could not copy." when the clipboard is not available (design sync 12-08)

#### Scenario: No apps
- **WHEN** there are no apps
- **THEN** "No apps yet", "Add your first app to let people sign in to it with a Passmoji code." and "Add app"

### Requirement: Add app
"+ Add app" SHALL open a modal (max 480px) that checks the app in this order and shows the first problem in an amber alert: "Enter the app name.", "Use an https:// address or the app's own scheme. Plain http:// is not safe.", "Pick at least one thing the app can read." The API's messages ("An app with this name already exists.", "Pick macOS app, Web, iOS or Android.", and its message for a name over 60 characters) show in the same alert (API sync 12-08).

#### Scenario: Fields
- **WHEN** the modal opens
- **THEN** it has "App name"; "Platform" (macOS app, Web, iOS, Android as a choice group, Web selected); "Redirect address" (mono, placeholder "https://your-app.com/auth/callback", hint "Where Passmoji sends people after they sign in. Use https:// or your app's own scheme, like dicto://"); "The app can read" (Basic profile, Email, both checked); and Cancel / "Add app"

#### Scenario: Added
- **WHEN** a valid app is added
- **THEN** "Adding app…" shows, then the secret modal "App added · save its secret"

#### Scenario: Plain http
- **WHEN** the redirect address is `http://lexigram990.com/cb`
- **THEN** the alert shows the http message and nothing is sent

#### Scenario: Unsafe scheme
- **WHEN** the redirect address is `javascript://x` or `file:///etc/passwd`
- **THEN** the same message shows and nothing is sent

### Requirement: Secret shown once
The secret modal (max 500px) SHALL show the title ("App added · save its secret" after adding, "New client secret" after rotating), "{name} · {clientId}", "Client secret" in a mono box, an amber note ("This is the only time the secret is shown. Put it in the app's server settings now." after adding, "This is the only time the secret is shown. The old secret has stopped working." after rotating), "Copy secret" and a primary "I saved it" (see `feedback-ui`).

#### Scenario: Copy
- **WHEN** the admin picks "Copy secret"
- **THEN** the toast says "Secret copied.", or "Could not copy." when the clipboard is not available (design sync 12-08)

### Requirement: New secret
"New secret" SHALL confirm with "Make a new secret for {name}?", "The current secret stops working right away. Update {name} with the new secret or its sign-in will fail.", Cancel / navy "Make new secret". Confirming calls `POST /admin/apps/:id/secret` with "Making a new secret…" and opens the secret modal "New client secret".

#### Scenario: Rotated
- **WHEN** the admin confirms
- **THEN** the new secret shows once and the old one no longer works

### Requirement: Turn sign-in off and on
Switching off SHALL confirm with "Turn off sign-in for {name}?", "People can't sign in to {name} with Passmoji until you turn it back on. Anyone signed in now is signed out.", "Keep on" / red "Turn off", then `PATCH /admin/apps/:id {enabled:false}` with "Turning off sign-in…" and the toast "Sign-in turned off for {name}." Switching on SHALL NOT confirm: "Turning on sign-in…", then "Sign-in turned on for {name}." The switch shows the server's value only.

#### Scenario: Keep on
- **WHEN** the admin picks "Keep on"
- **THEN** the switch stays on and nothing is sent

#### Scenario: Turned off
- **WHEN** the admin confirms
- **THEN** the tile turns grey, the badge says "Sign-in off" and the summary updates

### Requirement: Remove app
"Remove" SHALL confirm with "Remove {name}?", "The app loses its client ID and secret, and nobody can sign in to it with Passmoji. Users and their tokens are kept. This can't be undone.", "Keep app" / red "Remove app", then `DELETE /admin/apps/:id` with "Removing app…" and the toast "{name} removed."

#### Scenario: Removed
- **WHEN** the admin confirms
- **THEN** the card disappears and the summary updates

### Requirement: Exact values
The page SHALL match the Apps boards: card radius 14 and padding 20, tile radius 12, Client ID box radius 10, chips radius 999 on `ACCENT_SOFT`.

#### Scenario: Pixel check
- **WHEN** the page is compared with board "1 · Supported apps" at 1360px
- **THEN** sizes, colours and copy match
