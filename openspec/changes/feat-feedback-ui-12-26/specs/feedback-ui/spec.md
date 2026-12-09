## ADDED Requirements

### Requirement: Modal base
Every modal SHALL dim the page with a 55% `INK` scrim, trap focus inside, close with Escape or its close button, and return focus to the control that opened it. Modals are white, radius 16, padding 24, at most 440–520px wide (as each board sets), and stack to full width minus 16px on phones.

#### Scenario: Keyboard
- **WHEN** a modal is open and the admin presses Tab repeatedly
- **THEN** focus cycles through the modal's controls only

#### Scenario: Close and focus return
- **WHEN** the admin presses Escape in a form or confirm modal
- **THEN** it closes and focus returns to the button that opened it

### Requirement: Confirm modal
Destructive or hard-to-undo actions SHALL confirm in a `role="alertdialog"` modal with a 56px warning illustration (or a 44px alert icon), a title that names the thing ("Revoke token for Linh Tran?"), a 14px muted body that says exactly what will happen, and right-aligned buttons: the safe secondary action first, then the action button (red `DANGER` when destructive, navy otherwise). The action runs only from its button.

#### Scenario: Cancel
- **WHEN** the admin picks the secondary button, presses Escape or clicks the scrim
- **THEN** the modal closes and nothing is sent

#### Scenario: Confirm
- **WHEN** the admin picks the action button
- **THEN** the modal closes, the loading modal opens with the action's -ing title, and the action's result follows (toast or next modal)

### Requirement: One-time secret modal
A secret (user token, client secret, admin passcode) SHALL be shown in a modal that cannot be closed by the scrim or Escape, with the code (emoji grid, or a mono box for a client secret), the line "This is the only time the full … is shown.", Copy, and a primary button that closes it. The user-token and client-secret modals also have an X; the admin-passcode modals do not (design sync 12-08). The secret MUST live only in this modal's props and be gone once it closes.

#### Scenario: Copy works
- **WHEN** the admin picks Copy
- **THEN** the whole code is on the clipboard and the toast says "Token copied." / "Secret copied." / "Passcode copied."

#### Scenario: Copy fails
- **WHEN** the clipboard is not available
- **THEN** the toast says "Could not copy. Select the token manually.", "Could not copy. Select the passcode manually." or, for an app's secret or Client ID, "Could not copy." (design sync 12-08), and the code stays on screen, selectable

#### Scenario: X or no X
- **WHEN** the admin looks for a way out of the admin-passcode modal (Settings 3 and 6)
- **THEN** there is no X and only "I've saved it" (or "Send by email") closes it; the user-token and client-secret modals (Users 5 and 6, Apps 5) also close with a 44px X

#### Scenario: Primary button
- **WHEN** a secret modal opens
- **THEN** its primary button says "I saved it" (client secret), "I've saved it" (your new admin passcode) or "Send by email" (user token, new admin's passcode)

#### Scenario: Only-time line
- **WHEN** a token or passcode is shown, or a client secret
- **THEN** the "only time" line is muted 13px text for tokens and passcodes, and an amber note with the alert icon for the client secret

#### Scenario: Gone after close
- **WHEN** the modal closes
- **THEN** nothing on the page, in storage or in a store holds the code

### Requirement: Loading modal
Every action that calls the API SHALL show the loading modal while it runs: a 360px card (radius 18, padding 28/24/24) over the scrim with the 64px brand loader, an -ing title and "This only takes a moment.", with `aria-busy` and `aria-live="polite"`. It has the variants simple, steps, slow and done.

#### Scenario: Simple
- **WHEN** the admin revokes a token
- **THEN** the modal shows the loader, "Revoking token…" and "This only takes a moment."

#### Scenario: Steps
- **WHEN** a job has steps
- **THEN** each item is done (green check), active (spinner, 600) or waiting (grey ring), read as ", done", ", in progress" or ", waiting", in a `GROUND` box with radius 12; the board's example is "Sending token…" / "Please keep this window open." with "Checking the user", "Generating the token", "Sending the email" (design sync 12-08)

#### Scenario: Done
- **WHEN** a stepped job finishes
- **THEN** a 64px green check on `SUCCESS_SOFT` replaces the loader, with a result title and message (board: "Token sent" / "Linh Tran will get the email in a minute.")

#### Scenario: Fast action
- **WHEN** an action finishes in under 8 seconds
- **THEN** the modal closes and the result shows

#### Scenario: Slow action
- **WHEN** an action runs over 8 seconds
- **THEN** the message becomes "Still working on it." (board title "Saving changes…") with the amber note "This is taking longer than usual. You can keep waiting or cancel and try again." and Cancel

#### Scenario: Slow action, cancelled
- **WHEN** an action runs over 8 seconds and the admin picks Cancel
- **THEN** the request is aborted, the modal shows "Cancelled" / "Nothing was changed." briefly, and closes

#### Scenario: Failure
- **WHEN** the action fails
- **THEN** the modal closes and the error shows where the action started (form alert, or an error toast for row actions)

### Requirement: Toasts
The system SHALL show results as a toast fixed at the bottom centre, 24px from the edge: `INK` background, white 14px text, radius 12, a `TOAST_CHECK` check icon and a 32px "Dismiss" button, `role="status"`. It hides after 3.2 seconds and a new toast replaces the current one. Errors after a row action use the same toast with a `DANGER_SOFT` alert icon and `role="alert"`.

#### Scenario: Replace
- **WHEN** a second toast arrives while one is showing
- **THEN** the first disappears and only the second shows

### Requirement: Empty states
Every list SHALL show an empty state (spot illustration, title, one sentence, optional action) when there is nothing to show, and a different one when a search or filter hides every row. The "no results" state has a "Clear search" action only where its board draws one (Users yes, Security no; design sync 12-08), and that action clears both the search and the filter.

#### Scenario: Filter hides everything
- **WHEN** a search on Users matches no rows
- **THEN** the "no results" state shows with "Clear search", which empties the search and resets the filter to All

### Requirement: Form alerts
A form problem SHALL show in a `role="alert"` box (radius 10, padding 10/12, 14px, alert icon) above the form's buttons. It is amber (`WARNING` on `WARNING_SOFT`) in Add user, Add app and Trust an IP, and red (`DANGER` on `DANGER_SOFT`) in the admin-account modals and on the sign-in page (design sync 12-08).

#### Scenario: Colour by form
- **WHEN** Add user and Add admin each show an error
- **THEN** Add user's alert is amber and Add admin's is red

### Requirement: Skeletons
Lists and cards that are loading SHALL show `WSkeleton` bars with a shimmer from `#E6E9EE` to `#F3F5F8`, 1.4 s linear, repeating; under `prefers-reduced-motion` they are static (design sync 12-08, "Loading & Modals" board).

#### Scenario: Reduced motion
- **WHEN** the system asks for reduced motion
- **THEN** skeletons and the brand loader do not move
