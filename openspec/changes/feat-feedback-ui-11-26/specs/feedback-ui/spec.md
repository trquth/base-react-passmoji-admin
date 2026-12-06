## ADDED Requirements

### Requirement: Loading modal
Any action that waits on the backend SHALL show a centered modal (max 360px, 18px radius, over a `rgba(18,21,28,0.55)` scrim) with the animated logo, a title (e.g. "Generating token…") and the message "This only takes a moment." It SHALL be `role="dialog"`, `aria-modal="true"`, `aria-busy="true"` with a polite live region.

#### Scenario: Request in flight
- **WHEN** the admin triggers an action
- **THEN** the modal appears and the page behind it cannot be interacted with until the request ends

#### Scenario: Slow request
- **WHEN** a request takes longer than the slow threshold (default 8 s)
- **THEN** the modal message changes to say it is taking longer than usual and offers a way to close and retry

#### Scenario: Optional steps
- **WHEN** an action has several stages
- **THEN** the modal may list steps with the current one animated and finished ones checked

### Requirement: Confirm modal
Destructive or disruptive actions SHALL use one ConfirmModal with a title naming the target, a body explaining consequences in plain words, a Cancel (or "Stay …") button and a danger-styled action button.

#### Scenario: Escape closes
- **WHEN** a confirm modal is open and the user presses Escape or the scrim
- **THEN** it closes without running the action

#### Scenario: Focus management
- **WHEN** a modal opens
- **THEN** focus moves into it, stays trapped, and returns to the trigger on close

### Requirement: One-time secret modal
Secrets (user token, client secret, admin passcode) SHALL be shown in a SecretModal with a Copy button and a final acknowledgement button; it SHALL not close on scrim click.

#### Scenario: Copy
- **WHEN** Copy is pressed
- **THEN** the value is written to the clipboard and a toast confirms; if the clipboard fails the toast says "Could not copy." and the value stays selectable

### Requirement: Toasts
Toasts SHALL be `role="status"`, appear for 3.2 seconds, and show one short sentence ending in a period.

#### Scenario: Replace
- **WHEN** a second toast fires while one is visible
- **THEN** the new message replaces the old one and the timer restarts

### Requirement: Empty states
Lists SHALL show an empty state (illustration or icon, title, one helper sentence, and a primary action when one exists) instead of an empty table.

#### Scenario: Filtered empty
- **WHEN** a search or filter hides all rows
- **THEN** the empty state offers "Clear search" rather than the create action
