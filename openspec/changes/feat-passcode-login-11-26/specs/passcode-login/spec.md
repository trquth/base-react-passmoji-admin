## ADDED Requirements

### Requirement: Split-panel layout
The login page SHALL use a two-column grid: a navy (`--navy-900`) brand panel (5fr) with the logo, headline "One passcode for every app you use." and a faint dot pattern, and a white form panel (7fr) with a form at most 400px wide.

#### Scenario: Narrow screen
- **WHEN** the viewport is 860px wide or less
- **THEN** the grid becomes one column, the brand panel shrinks to the logo only and the headline is hidden

### Requirement: App context
The form SHALL show which app is requesting sign-in (letter tile and app name) above the "Sign in" heading. In admin mode it SHALL show "Passmoji Admin".

#### Scenario: App sign-in
- **WHEN** Lexigram990 sends a user to Passmoji
- **THEN** the form shows tile "L", "Lexigram990", and help text "No passcode, or yours has expired? Ask your Passmoji admin for a new one."

### Requirement: Passcode field
The page SHALL provide one passcode input (min height 52px, `autocomplete="one-time-code"`, no autocapitalize, no spellcheck) with a show/hide button, hidden by default, and the hint "Paste it exactly as you received it."

#### Scenario: Toggle visibility
- **WHEN** the user presses the eye button
- **THEN** the input switches between `password` and `text`, and the button label switches between "Show passcode" and "Hide passcode" with `aria-pressed` updated

#### Scenario: Sign in disabled while empty
- **WHEN** the field is empty or only whitespace
- **THEN** the Sign in button is styled disabled (`aria-disabled="true"`) and submitting does nothing

### Requirement: Passcode verification
The app SHALL strip all whitespace from the entered passcode and verify it with the backend, showing the loading modal while waiting.

#### Scenario: Correct passcode
- **WHEN** a valid, unexpired passcode is submitted
- **THEN** the page shows a success view ("You're signed in" with a shield-check illustration and "Taking you back to <app>…") and redirects to the app's registered redirect address

#### Scenario: Wrong or expired passcode
- **WHEN** the passcode is wrong or expired
- **THEN** the field is cleared and outlined in red (2px `--danger`), and an alert reads "That passcode is wrong or has expired. N attempts left before sign-in is paused for 15 minutes." (singular "attempt" when N is 1)
- **AND** the alert clears as soon as the user types again

### Requirement: Sign-in pause
After the configured number of failed attempts from one IP the page SHALL show a paused state and hide the form.

#### Scenario: Blocked IP
- **WHEN** the backend reports the IP is blocked
- **THEN** the page shows an hourglass illustration, "Sign-in is paused for a while" and "Too many wrong passcodes came from this network. Try again in <time>. If you think this is a mistake, ask your Passmoji admin."
- **AND** no passcode input is rendered

### Requirement: Admin sign-in
Admin mode SHALL reuse the same form, with the app tile "P", help text linking to admin passcode recovery, and success text "Opening Passmoji Admin…" followed by navigation to the originally requested admin route.

#### Scenario: Admin signs in
- **WHEN** the admin enters a valid admin passcode
- **THEN** an admin session starts and the app opens `/users` (or the saved return route)

### Requirement: Accessibility and motion
Errors SHALL use `role="alert"`, status messages `role="status"`, and illustrations SHALL have `role="img"` with an `aria-label`. Animations SHALL stop when `prefers-reduced-motion: reduce` is set.

#### Scenario: Reduced motion
- **WHEN** the user prefers reduced motion
- **THEN** the loading logo shows fully drawn and static
