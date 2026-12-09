## ADDED Requirements

### Requirement: Modal base
The system SHALL draw every modal as a white card centred over a fixed scrim, at most as wide as its board sets, scrolling inside itself when taller than the screen. It traps focus, closes with Escape or its close button where it has one, and returns focus to the control that opened it. A click on the scrim MUST NOT close any modal.

#### Scenario: Card and scrim
- **WHEN** a modal opens
- **THEN** the card has radius 16, padding 24, gap 16 and shadow `0 20px 40px rgba(18,21,28,0.25)`, over a `SCRIM` layer (55% `INK`, 24px padding all round, z-index 50), and is at most 360 (loading), 420–440 (confirm, outcome), 460 (forms) or 500–520 (secrets) wide

#### Scenario: Keyboard
- **WHEN** a modal is open and the admin presses Tab repeatedly
- **THEN** focus cycles through the modal's controls only

#### Scenario: Close and focus return
- **WHEN** the admin presses Escape in a form or confirm modal
- **THEN** it closes and focus returns to the button that opened it

#### Scenario: Click outside
- **WHEN** the admin clicks the dimmed page behind a modal
- **THEN** nothing happens and the modal stays open

#### Scenario: Close button
- **WHEN** a modal has a close button
- **THEN** it is the 44px X at the top right (`aria-label="Close"`), and the title keeps its place

#### Scenario: Phone
- **WHEN** the screen is 390px wide
- **THEN** the card is 342px wide (24px scrim padding) and its content wraps, with buttons stacking if they do not fit in one row

#### Scenario: Stacking
- **WHEN** a modal, a toast and the loading modal are all showing
- **THEN** the toast sits above the modal (z-index 60) and the loading modal above both (70)

### Requirement: Confirm modal
The system SHALL confirm destructive or hard-to-undo actions in a modal with a mark on the left, a title that names the thing ("Revoke token for Linh Tran?"), a 14px muted body that says what will happen, and right-aligned buttons: the safe action first ("Keep token"), then the action button, which alone runs the action. A confirm that warns has `role="alertdialog"` with `aria-describedby` on the body; the others have `role="dialog"`.

#### Scenario: Mark
- **WHEN** a confirm is drawn
- **THEN** its mark is a 56px mini illustration (a soft-blue disc with a white triangle or door and a corner badge: amber for "turn off" and "new secret", red for "remove" and "block") on the Apps, Security and Settings boards, or a 44px red-soft circle with a red alert icon in the Users revoke dialog

#### Scenario: Cancel
- **WHEN** the admin picks the secondary button or presses Escape
- **THEN** the modal closes and nothing is sent

#### Scenario: Confirm
- **WHEN** the admin picks the action button
- **THEN** the modal closes, the loading modal opens with the action's -ing title ("Revoking token…"), and the action's result follows (toast or next modal)

#### Scenario: Destructive tone
- **WHEN** a confirm is destructive (Revoke token, Remove app, Block permanently, Remove admin)
- **THEN** its mark is red and its action button is `DANGER`

#### Scenario: Neutral tone
- **WHEN** a confirm is not destructive (Sign out, New secret)
- **THEN** its action button is navy; its role is `dialog` (as is "Turn off sign-in", whose board draws a red button in a `dialog`), except "Make a new admin passcode?", which is an `alertdialog` with a navy button

### Requirement: One-time secret modal
The system SHALL show a secret (user token, client secret, admin passcode) once, in a modal that Escape does not close, with the secret, an "only time" line, Copy, and a primary button that closes it. The user-token and client-secret modals also have the 44px X; the admin-passcode modals do not. The secret MUST live only in this modal's props and be gone once it closes.

#### Scenario: Secret display
- **WHEN** the modal shows a token or passcode
- **THEN** it is an emoji grid of 10 × 2 tiles
- **WHEN** it shows a client secret
- **THEN** it is a mono 14px box on `GROUND` with a `BORDER_BUTTON` border, radius 10, padding 12, breaking anywhere, labelled "Client secret"

#### Scenario: Copy works
- **WHEN** the admin picks Copy
- **THEN** the whole secret is on the clipboard and the toast says "Token copied." / "Secret copied." / "Passcode copied."

#### Scenario: Copy fails
- **WHEN** the clipboard is not available
- **THEN** the toast says "Could not copy. Select the token manually.", "Could not copy. Select the passcode manually." or, for an app's secret or Client ID, "Could not copy.", and the secret stays on screen, selectable

#### Scenario: X or no X
- **WHEN** the admin looks for a way out of an admin-passcode modal
- **THEN** there is no X and only its primary button closes it; the user-token and client-secret modals also close with the X

#### Scenario: Primary button
- **WHEN** a secret modal opens
- **THEN** its primary button says "I saved it" (client secret), "I've saved it" (your new admin passcode) or "Send by email" (user token, new admin's passcode)

#### Scenario: Only-time line
- **WHEN** a token or passcode is shown
- **THEN** the "only time" line is muted 13px text under the secret
- **WHEN** a client secret is shown
- **THEN** it is an amber note (`WARNING` on `WARNING_SOFT`, alert icon, radius 10, padding 10/12, 14px)

#### Scenario: Replaced token note
- **WHEN** a new token replaces an unused one
- **THEN** an amber note "The previous token for this user no longer works." shows above the "only time" line (no `role="alert"`)

#### Scenario: Gone after close
- **WHEN** the modal closes
- **THEN** nothing on the page, in storage or in a store holds the secret

### Requirement: Loading modal
The system SHALL show the loading modal while any action that calls the API runs: a 360px card (radius 18, padding 28/24/24, centred, gap 16) over its own scrim (z-index 70) with `role="dialog"`, `aria-modal`, `aria-busy="true"`, the 64px brand loader, an -ing title (18/700) and a 14px muted message ("This only takes a moment."), the text in an `aria-live="polite"` region. It cannot be closed by Escape. It has the variants simple, steps, slow and done.

#### Scenario: Simple
- **WHEN** the admin revokes a token
- **THEN** the modal shows the loader, "Revoking token…" and "This only takes a moment."

#### Scenario: Steps
- **WHEN** a job has steps
- **THEN** an ordered list in a `GROUND` box (radius 12, padding 12/14, gap 10, 14px) shows each step as done (20px green check circle), active (spinner, text 600) or waiting (20px ring, 2px `BORDER_INPUT`, muted text), read as ", done", ", in progress" or ", waiting"; the board's example is "Sending token…" / "Please keep this window open." with "Checking the user", "Generating the token", "Sending the email"

#### Scenario: Done
- **WHEN** a stepped job finishes
- **THEN** a 64px `SUCCESS` check on `SUCCESS_SOFT` replaces the loader, `aria-busy` becomes `false`, and the title and message show the result (board: "Token sent" / "Linh Tran will get the email in a minute.")

#### Scenario: Fast action
- **WHEN** an action finishes in under 8 seconds
- **THEN** the modal closes and the result shows

#### Scenario: Slow action
- **WHEN** an action runs over 8 seconds (this app's threshold; the board shows only the state)
- **THEN** the title stays the action's -ing title, the message becomes "Still working on it.", and an amber note "This is taking longer than usual. You can keep waiting or cancel and try again." and a Cancel button appear

#### Scenario: Slow action, cancelled
- **WHEN** the admin picks Cancel
- **THEN** the request is aborted and the modal shows "Cancelled" / "Nothing was changed." without the loader, then closes

#### Scenario: Failure
- **WHEN** the action fails
- **THEN** the modal closes and the error shows where the action started (form alert, or an error toast for row actions)

### Requirement: Outcome modal
The system SHALL provide an outcome modal for a result that deserves a picture: an illustration from `design-system` ("Code sent", "Code not sent"), a title, a 14px muted sentence, an optional mono "Error ref" box and right-aligned buttons. Warnings keep the plain icon of a confirm modal. Each screen spec sets its own copy (the Components board uses "access code" wording). No screen board uses it yet, so it appears on `/_components` and is wired up by the first screen spec that names it.

#### Scenario: Look
- **WHEN** an outcome modal opens
- **THEN** it is a 420px card with a 160 × 120 illustration, and the "Error ref" box is 12px mono on `GROUND`, radius 8, padding 10/12

#### Scenario: Sent
- **WHEN** an outcome modal reports success
- **THEN** it shows the "Code sent" illustration with a green check, a title and a primary "Done"

#### Scenario: Not sent
- **WHEN** an outcome modal reports a failure
- **THEN** it shows the "Code not sent" illustration with a red cross, says what did and did not happen, and offers Close and "Try again"

#### Scenario: Illustration name
- **WHEN** the illustration is drawn
- **THEN** it has `role="img"` and an `aria-label` that says what happened

### Requirement: Toasts
The system SHALL show results as a toast fixed at the bottom centre, 24px from the edge, above modals (z-index 60), with `role="status"`, a check icon and a "Dismiss" button. It hides after 3.2 seconds and a new toast replaces the current one. Errors after a row action use the same toast with a `DANGER_SOFT` alert icon and `role="alert"`.

#### Scenario: Look
- **WHEN** a toast shows
- **THEN** it has an `INK` background, white 14px text, radius 12, padding 12/16, gap 10, shadow `0 10px 30px rgba(18,21,28,0.3)`, at most the screen width minus 48px, a `TOAST_CHECK` check icon and a 32px "Dismiss" button

#### Scenario: Replace
- **WHEN** a second toast arrives while one is showing
- **THEN** the first disappears and only the second shows

#### Scenario: Dismiss
- **WHEN** the admin picks "Dismiss"
- **THEN** the toast hides at once

#### Scenario: Over a modal
- **WHEN** a toast shows while a modal is open
- **THEN** the toast is fully visible and the modal stays open

### Requirement: Empty states
The system SHALL give every list an empty state when there is nothing to show, and a different one when a search or filter hides every row: centred, with an illustration, a title, one muted sentence and an optional action. The "no results" state has a "Clear search" action only where its board draws one (Users yes, Security no), and that action clears both the search and the filter.

#### Scenario: Look
- **WHEN** an empty state shows
- **THEN** the title is 600, the sentence 14px muted at most 360px wide, the action 44px; it sits in the table's own area (padding 40/20) or, for a page with no items, in a white card (radius 14, padding 48/20, gap 8) with a primary action ("Add app")

#### Scenario: Filter hides everything
- **WHEN** a search on Users matches no rows
- **THEN** the "no results" state shows with "Clear search", which empties the search and resets the filter to All

#### Scenario: Nothing yet
- **WHEN** a page has no items at all
- **THEN** the empty state shows its illustration and a primary action that starts adding the first item

### Requirement: Form alerts
The system SHALL show a form problem in a `role="alert"` box (radius 10, padding 10/12, 14px, alert icon, gap 8) above the form's buttons. It is amber (`WARNING` on `WARNING_SOFT`) in Add user, Add app and Trust an IP, and red (`DANGER` on `DANGER_SOFT`) in the admin-account modals and on the sign-in page. `WFormAlert` takes a `tone` of `warning` (default) or `danger`.

#### Scenario: Colour by form
- **WHEN** Add user and Add admin each show an error
- **THEN** Add user's alert is amber and Add admin's is red

#### Scenario: Announced
- **WHEN** an alert appears after Submit
- **THEN** screen readers announce it, and it disappears when the admin edits the field it names
