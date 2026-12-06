## ADDED Requirements

### Requirement: App list
The Apps page SHALL list each app as a card with a letter tile (navy when on, grey `#8A919E` when off), name, platform, Client ID (with copy), redirect address, "Can read" scope chips (Basic profile, Email), a sign-in switch, "New secret" and "Remove" buttons, plus a summary "N apps · sign-in on for X, off for Y".

#### Scenario: Copy client ID
- **WHEN** the admin presses copy on the Client ID
- **THEN** it is copied and a toast says "Client ID copied."; on failure "Could not copy."

### Requirement: Add app
"Add app" SHALL open a modal with App name, Platform (macOS app, Web, iOS, Android; single choice), Redirect address and "The app can read" scopes (Basic profile, Email; both on by default).

#### Scenario: Unsafe redirect
- **WHEN** the redirect address starts with `http://`
- **THEN** the modal shows "Use an https:// address or the app's own scheme. Plain http:// is not allowed." and nothing is saved

#### Scenario: Custom scheme
- **WHEN** the redirect address is `dicto://callback`
- **THEN** it is accepted

#### Scenario: Created
- **WHEN** the form is valid
- **THEN** a Client ID and secret (`pm_sk_` + 32 hex chars from `crypto.getRandomValues`) are issued and the one-time secret modal opens

### Requirement: Secret shown once
The client secret SHALL be shown only in a one-time modal with a monospace value, "Copy secret" and "I saved it".

#### Scenario: After closing
- **WHEN** the modal is closed
- **THEN** the secret is never displayed again anywhere in the UI

### Requirement: Rotate secret
"New secret" SHALL require confirmation stating the current secret stops working right away.

#### Scenario: Rotate
- **WHEN** the admin confirms "Make a new secret for <app>?"
- **THEN** the old secret is invalidated and the one-time secret modal opens with the new one

### Requirement: Turn sign-in on or off
The switch SHALL turn sign-in on without confirmation and off only after confirmation.

#### Scenario: Turn off
- **WHEN** the admin flips an enabled app off and confirms "Turn off sign-in for <app>?"
- **THEN** people can't sign in to it and anyone signed in is signed out, the tile turns grey, status reads "Sign-in off", and a toast confirms

#### Scenario: Turn on
- **WHEN** the admin flips a disabled app on
- **THEN** sign-in resumes, status reads "Sign-in on", and a toast says "Sign-in turned on for <app>."

### Requirement: Remove app
Removing SHALL require confirmation that the app loses its client ID and secret, users and tokens are kept, and the action can't be undone.

#### Scenario: Remove
- **WHEN** the admin confirms
- **THEN** the card disappears and a toast says "<app> removed."

### Requirement: Empty state
With no apps the page SHALL show "No apps yet" with "Add your first app to let people sign in to it with a Passmoji code." and an Add app button.

#### Scenario: First visit
- **WHEN** the list is empty
- **THEN** the empty state replaces the list and the summary line is hidden
