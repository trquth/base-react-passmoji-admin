## ADDED Requirements

### Requirement: Apps list
The system SHALL show Owners only (see `admin-accounts`' role limits; the API answers 403 `ADMIN_ROLE_REQUIRED` to other roles) an Apps page titled "Supported apps" with "Apps that let people sign in with Passmoji. Turn sign-in on or off, manage keys and redirect addresses." and "+ Add app", show the summary "{n} apps · sign-in on for {x}, off for {y}" (14px `INK_SOFT`), and list `GET /admin/apps` as cards in a grid (`auto-fill, minmax(340px, 1fr)`).

#### Scenario: Card
- **WHEN** an app is listed
- **THEN** its card shows a 44px letter tile (navy when on, `DISABLED_TILE` when off), the name, the platforms line ("All platforms" when all four are on, otherwise the picked ones in the order macOS app, Web, iOS, Android joined with " · "), a switch button (56 × 44 hit area, a 46 × 26 track with a 20px white knob, `aria-pressed`, `aria-label="Sign-in with Passmoji for {name}"`), a badge "Sign-in on" (green) or "Sign-in off" (grey), a 17/600 name in the card's `h2`, "Client ID" (12/600 `INK_SOFT`) in a mono 13px box on `GROUND` (radius 8, ellipsis) with a 44 × 40 copy button (`aria-label="Copy client ID for {name}"`), "Redirect address" with the link icon in mono, "Can read" chips ("Basic profile", "Email"; 12/500 on `ACCENT_SOFT`), and, under a top border at the card's foot, 40px "New secret" and red-outline "Remove" buttons

#### Scenario: Demo data
- **WHEN** the page loads from the demo-seeded API
- **THEN** it shows "3 apps · sign-in on for 3, off for 0" and cards for Dicto., Lexigram990 and PicLingo

#### Scenario: Copy Client ID
- **WHEN** the admin copies a Client ID
- **THEN** the toast says "Client ID copied.", or "Could not copy." when the clipboard is not available

#### Scenario: No apps
- **WHEN** there are no apps
- **THEN** the "All apps connected" illustration, "No apps yet" (17/600), "Add your first app to let people sign in to it with a Passmoji code." and a primary "Add app" show in a card (see `feedback-ui`)

### Requirement: Add app
The system SHALL open a modal (max 480px) from "+ Add app" that checks the app in this order and shows the first problem in an amber alert: "Enter the app name.", "Use an https:// address or the app's own scheme. Plain http:// is not safe.", "Pick at least one platform.", "Pick at least one thing the app can read." (the board also checks a duplicate name on the page; here the API does it and its message shows, see below) The API's messages show in the same alert: the error `message`, or for a 422 `VALIDATION_ERROR` the first `details` issue.

#### Scenario: Fields
- **WHEN** the modal opens
- **THEN** it has "App name"; "Platforms" with the hint "Pick one or more" (12px, muted) on the same line, then toggle buttons (40px high, radius 10, `aria-pressed`, a check icon when on): "All platforms", a 1px `BORDER` divider, and macOS app, Web, iOS, Android, with Web on; "Redirect address" (mono, placeholder "https://your-app.com/auth/callback", hint "Where Passmoji sends people after they sign in. Use https:// or your app's own scheme, like dicto://"); "The app can read" (Basic profile, Email, both checked); and Cancel / "Add app"

#### Scenario: Platforms
- **WHEN** the admin taps "All platforms"
- **THEN** all four platform buttons turn on and "All platforms" shows its check; tapping it again turns all four off
- **WHEN** the admin turns one platform off while all were on, or on while some were off
- **THEN** "All platforms" is on only while all four are on, and the picked platforms keep the order macOS app, Web, iOS, Android

#### Scenario: No platform
- **WHEN** every platform is off and the admin taps "Add app" (and the name and redirect address are fine)
- **THEN** the amber alert says "Pick at least one platform." and nothing is sent

#### Scenario: Several platforms, blocked on API
- **WHEN** the admin picks more than one platform and adds the app
- **THEN** **Blocked on API:** the API stores one `platform` per app (`POST /admin/apps` takes a single value and the database allows only `macOS app`, `Web`, `iOS` or `Android`), so the page sends the first picked platform in the order macOS app, Web, iOS, Android, the card shows the platform the API returns, and the other picks are not saved; the repository holds this in one place so a `platforms` list can replace it without changing the page

#### Scenario: Added
- **WHEN** a valid app is added
- **THEN** "Adding app…" shows, then the secret modal "App added · save its secret"

#### Scenario: Plain http
- **WHEN** the redirect address is `http://lexigram990.com/cb`
- **THEN** the alert shows the http message and nothing is sent

#### Scenario: Name too long
- **WHEN** `POST /admin/apps` answers 422 `VALIDATION_ERROR` with `details: [{field: "name", issue: "Use 60 characters or fewer."}]`
- **THEN** the alert says "Use 60 characters or fewer." and the fields are kept (the admin sets no limit of its own; pending API change `fix-app-registration-name-length-12-26`)

#### Scenario: Duplicate name
- **WHEN** `POST /admin/apps` answers 422 `UNPROCESSABLE` "An app with this name already exists."
- **THEN** the alert shows that message and the fields are kept

#### Scenario: Unsafe scheme
- **WHEN** the redirect address is `javascript://x` or `file:///etc/passwd`
- **THEN** the same message shows and nothing is sent

### Requirement: Secret shown once
The secret modal (max 500px) SHALL show the title ("App added · save its secret" after adding, "New client secret" after rotating), "{name} · {clientId}", "Client secret" in a mono box, an amber note ("This is the only time the secret is shown. Put it in the app's server settings now." after adding, "This is the only time the secret is shown. The old secret has stopped working." after rotating), "Copy secret" and a primary "I saved it" (see `feedback-ui`).

#### Scenario: Copy
- **WHEN** the admin picks "Copy secret"
- **THEN** the toast says "Secret copied.", or "Could not copy." when the clipboard is not available

### Requirement: New secret
The system SHALL confirm "New secret" (navy action, with the 56px mini illustration and an amber badge) with "Make a new secret for {name}?", "The current secret stops working right away. Update {name} with the new secret or its sign-in will fail.", Cancel / navy "Make new secret". Confirming calls `POST /admin/apps/:id/secret` with "Making a new secret…" and opens the secret modal "New client secret".

#### Scenario: Rotated
- **WHEN** the admin confirms and `POST /admin/apps/:id/secret` answers 200 `{id, clientId, secret}`
- **THEN** the new secret shows once and the old one no longer works

#### Scenario: App gone
- **WHEN** `POST /admin/apps/:id/secret` answers 404 `NOT_FOUND` "App not found."
- **THEN** the confirm closes, an error toast shows "App not found." and the list reloads

### Requirement: Turn sign-in off and on
The system SHALL confirm before switching sign-in off, and SHALL NOT confirm before switching it on. Off sends `PATCH /admin/apps/:id {enabled:false}` with "Turning off sign-in…" and the toast "Sign-in turned off for {name}."; on sends `{enabled:true}` with "Turning on sign-in…" and "Sign-in turned on for {name}." The switch shows the server's value only.

#### Scenario: Turn-off confirm
- **WHEN** the admin switches an app off
- **THEN** a confirm opens (red action, the 56px mini illustration with an amber badge): "Turn off sign-in for {name}?", "People can't sign in to {name} with Passmoji until you turn it back on. Anyone signed in now is signed out.", "Keep on" / red "Turn off"

#### Scenario: Keep on
- **WHEN** the admin picks "Keep on"
- **THEN** the switch stays on and nothing is sent

#### Scenario: Turned off
- **WHEN** the admin confirms and `PATCH /admin/apps/:id` answers 200
- **THEN** the tile turns grey, the badge says "Sign-in off" and the summary updates

#### Scenario: App gone
- **WHEN** `PATCH /admin/apps/:id` answers 404 `NOT_FOUND` "App not found."
- **THEN** the switch keeps its old value, an error toast shows "App not found." and the list reloads

### Requirement: Remove app
The system SHALL confirm "Remove" (red, with the 56px mini illustration and a red badge) with "Remove {name}?", "The app loses its client ID and secret, and nobody can sign in to it with Passmoji. Users and their tokens are kept. This can't be undone.", "Keep app" / red "Remove app", then `DELETE /admin/apps/:id` with "Removing app…" and the toast "{name} removed."

#### Scenario: Removed
- **WHEN** the admin confirms and `DELETE /admin/apps/:id` answers 204
- **THEN** the card disappears and the summary updates

#### Scenario: App gone
- **WHEN** `DELETE /admin/apps/:id` answers 404 `NOT_FOUND` "App not found."
- **THEN** an error toast shows "App not found." and the list reloads

### Requirement: Exact values
The page SHALL match the Apps boards: grid gap 16, card radius 14 and padding 20 with a 14px gap, tile radius 12, Client ID box radius 8, chips and badges radius 999.

#### Scenario: Pixel check
- **WHEN** the page is compared with board "1 · Supported apps" at 1360px
- **THEN** sizes, colours and copy match
