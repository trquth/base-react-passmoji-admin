## ADDED Requirements

### Requirement: Sidebar
Every signed-in page SHALL sit beside a 240px sticky, full-height sidebar on `ACCENT_DEEP` with the logo, a navigation for the sections the admin's role may open (all four for an Owner, Users only for an Admin; see `admin-accounts`), and a footer with the admin, Sign out and the version.

#### Scenario: Contents
- **WHEN** a signed-in page opens at 1280px
- **THEN** the sidebar shows the 36px logo and "Passmoji **Admin**"; a `<nav aria-label="Admin sections">` with Users, Apps, Security and Settings as 44px links (radius 10) with 18px icons; and a footer above a faint rule with a 32px avatar, the name, a 44px icon-only "Sign out" button and "Passmoji v{version}" in mono 12

#### Scenario: Current page
- **WHEN** the admin is on `/apps`
- **THEN** the Apps link has `aria-current="page"`, a `rgba(255,255,255,0.14)` fill and white 600 text, and no other link is marked current

#### Scenario: Version
- **WHEN** the app is built from version 0.3.0
- **THEN** the footer says "Passmoji v0.3.0"

#### Scenario: Admin name
- **WHEN** `GET /admin/me` answers with the admin's name (API sync 12-08)
- **THEN** the footer shows that name and its initial; until it answers, it shows "Admin" and "A"

### Requirement: Page frame
Each admin page SHALL put its content in a column of at most 1160px (Settings 880px) with padding 32/32/48 and a 20px gap, starting with `WPageHeader`: the 28/700 title and one sentence on the left, the page's primary action on the right.

#### Scenario: Header
- **WHEN** the Users page opens
- **THEN** it starts with "Users", "Add people, give them a sign-in token, and revoke a token at any time." and "+ Add user"

### Requirement: Phone layout
At 760px and under, the sidebar SHALL become a static top bar: logo, the nav as a wrapping row, and the avatar and Sign out to the right; the name and version are hidden. Tables scroll sideways inside their card instead of squeezing.

#### Scenario: Phone
- **WHEN** the admin opens Users at 390px wide
- **THEN** the nav is a row at the top, every link is still 44px tall, and the table scrolls sideways

### Requirement: Sign out entry point
The Sign out button SHALL open a confirm: "Sign out of Passmoji Admin?", "You'll be signed out on this device only. Users, their tokens and connected apps keep working as normal.", buttons "Stay signed in" and a navy "Sign out" with the log-out icon. Confirming shows "Signing you out…", then the sign-in page and the toast "You've signed out." (the sign-out itself is `admin-auth`).

#### Scenario: Stay
- **WHEN** the admin picks "Stay signed in"
- **THEN** the modal closes and nothing changes

#### Scenario: Sign out
- **WHEN** the admin confirms
- **THEN** they land on `/login` with the toast "You've signed out."

### Requirement: Routes, errors and not found
The system SHALL route `/` to `/users`, show a not-found page with a link back to Users for unknown paths, and catch render errors in an error page with "Something went wrong." and a Reload button.

#### Scenario: Unknown path
- **WHEN** the admin opens `/reports`
- **THEN** the not-found page shows inside the shell with a link to Users
