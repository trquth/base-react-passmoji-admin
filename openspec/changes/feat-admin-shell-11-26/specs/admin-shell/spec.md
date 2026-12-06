## ADDED Requirements

### Requirement: Sidebar navigation
The app SHALL show a 240px dark-navy (`--navy-900`) sticky sidebar with the Passmoji logo, a "Passmoji Admin" title, and links to Users, Apps, Security and Settings, in that order, with the admin's name and the app version (`Passmoji v<X.Y.Z>`) in the footer.

#### Scenario: Current page highlighted
- **WHEN** the admin is on `/apps`
- **THEN** the Apps link is shown as current (`aria-current="page"`) with a lighter background
- **AND** the other links use the hover style `rgba(255,255,255,0.08)` on hover

#### Scenario: Keyboard focus
- **WHEN** a sidebar link or the Sign out button receives keyboard focus
- **THEN** a 2px white outline with 2px offset is visible

### Requirement: Responsive layout
The shell SHALL collapse to a horizontal top bar at widths of 760px and below.

#### Scenario: Phone width
- **WHEN** the viewport is 760px wide or less
- **THEN** the sidebar becomes a static top bar with the links in a row and wrapping
- **AND** page content fills the full width below it

### Requirement: Page header
Every page SHALL start with an `h1` title and one line of helper text. Pages with a primary action SHALL place it at the right of the header.

#### Scenario: Users header
- **WHEN** the Users page loads
- **THEN** the title is "Users", the helper reads "Add people, give them a sign-in token, and revoke a token at any time.", and an "Add user" button is shown at the right

### Requirement: Sign out
The shell SHALL offer Sign out in the sidebar footer, guarded by a confirm modal.

#### Scenario: Confirm sign-out
- **WHEN** the admin clicks Sign out
- **THEN** a modal titled "Sign out of Passmoji Admin?" explains they are signed out on this device only and that users, tokens and apps keep working
- **AND** the buttons are "Stay signed in" and "Sign out"

#### Scenario: Signed out
- **WHEN** the admin confirms
- **THEN** the admin session is cleared, the app routes to `/login` and a toast says "You've signed out."

### Requirement: Route protection
Admin routes SHALL require an admin session.

#### Scenario: Not signed in
- **WHEN** an unauthenticated visitor opens `/users`
- **THEN** they are redirected to `/login` in admin mode and sent back to `/users` after sign-in
