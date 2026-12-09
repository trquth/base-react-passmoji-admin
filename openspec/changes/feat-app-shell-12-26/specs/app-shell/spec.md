## ADDED Requirements

### Requirement: Sidebar
The system SHALL put every signed-in page beside a 240px sticky, full-height sidebar on `ACCENT_DEEP` (gap 28, padding 20/14) with the logo, a navigation for the sections the admin's role may open (read from `GET /admin/me`; see `admin-accounts`), and a footer with the admin, Sign out and the API version.

#### Scenario: Contents
- **WHEN** an Owner's signed-in page opens at 1280px
- **THEN** the sidebar shows the 36px logo and "Passmoji **Admin**" (17/700, "Admin" in `SIDEBAR_MUTED` 500); a `<nav aria-label="Admin sections">` with the links for the Owner role (Users, Apps, Security and Settings) as 44px links (radius 10, padding 0 12, gap 10, 15px, 18px icons, `SIDEBAR_TEXT`); and a footer above a `rgba(255,255,255,0.14)` rule with a 32px avatar on `ACCENT_AVATAR`, the name (14px, `SIDEBAR_TEXT`), a 44px icon-only "Sign out" button and "Passmoji v{version}" in mono 12 (`SIDEBAR_MUTED`)

#### Scenario: Current page
- **WHEN** the admin is on `/apps`
- **THEN** the Apps link has `aria-current="page"`, a `rgba(255,255,255,0.14)` fill and white 600 text, and no other link is marked current

#### Scenario: Hover and focus
- **WHEN** the admin hovers a link or the Sign out button
- **THEN** it gets a `rgba(255,255,255,0.08)` fill
- **WHEN** it has keyboard focus
- **THEN** it shows a white 2px outline with offset 2

#### Scenario: Version
- **WHEN** `GET /health` answers 200 `{status: "ok", version: "0.3.0", db: "up"}`
- **THEN** the footer says "Passmoji v0.3.0" (see `api-status`); until it answers, or when it fails, the line shows "Passmoji" with no version; the line has the tooltip "Passmoji version"

#### Scenario: Admin name
- **WHEN** `GET /admin/me` answers with the admin's name
- **THEN** the footer shows that name and its initial; until it answers, it shows "Admin" and "A"

#### Scenario: Owner role
- **WHEN** `GET /admin/me` answers 200 with `role: "owner"`
- **THEN** the nav shows Users, Apps, Security and Settings

#### Scenario: Admin role
- **WHEN** `GET /admin/me` answers 200 with `role: "admin"`
- **THEN** the nav shows Users only; Apps, Security and Settings are owner-only (the API answers 403 `ADMIN_ROLE_REQUIRED`), and opening one shows "You can't open this page"

#### Scenario: Role not known yet
- **WHEN** `GET /admin/me` has not answered
- **THEN** the nav shows Users only, and the other links appear once the role is known

### Requirement: Page frame
The system SHALL put each admin page's content in a column of at most 1160px (Settings 880px) centred, with padding 32/32/48 and a 20px gap, starting with `WPageHeader`: the 28/700 title and one 15px muted sentence on the left, the page's primary action on the right (wrapping under the title on narrow screens, gap 16).

#### Scenario: Header
- **WHEN** the Users page opens
- **THEN** it starts with "Users", "Add people, give them a sign-in token, and revoke a token at any time." and "+ Add user"

#### Scenario: Page without an action
- **WHEN** the Settings page opens
- **THEN** its header has the title and sentence and no button

### Requirement: Phone layout
The system SHALL, at 760px and under, turn the sidebar into a static top bar (padding 10/16, gap 12): logo, the nav as a wrapping row, and the avatar and Sign out pushed to the right; the name and version are hidden. Tables scroll sideways inside their card instead of squeezing.

#### Scenario: Phone
- **WHEN** the admin opens Users at 390px wide
- **THEN** the nav is a row at the top, every link is still 44px tall, and the table scrolls sideways

### Requirement: Sign out entry point
The system SHALL open a confirm from the Sign out button (a non-destructive `dialog`): "Sign out of Passmoji Admin?", "You'll be signed out on this device only. Users, their tokens and connected apps keep working as normal.", buttons "Stay signed in" and a navy "Sign out" with the log-out icon. Confirming shows the loading modal "Signing you out…", then the sign-in page and the toast "You've signed out." (the sign-out itself is `admin-auth`).

#### Scenario: Stay
- **WHEN** the admin picks "Stay signed in"
- **THEN** the modal closes and nothing changes

#### Scenario: Sign out
- **WHEN** the admin confirms
- **THEN** they land on `/login` with the toast "You've signed out."

### Requirement: Role guard on owner-only routes
The system SHALL guard `/apps` and `/security` by role: when `GET /admin/me` says `role: "admin"`, opening either shows `admin-accounts`' "can't open" state inside the shell and calls none of that page's routes. `/users` and `/settings` are open to both roles.

#### Scenario: Admin types an owner-only address
- **WHEN** an Admin-role account opens `/security`
- **THEN** the "can't open" state shows, `GET /admin/security/ips` is not called, and no nav link is marked current

#### Scenario: Owner
- **WHEN** an Owner opens `/apps`
- **THEN** the Apps page loads

### Requirement: Routes, errors and not found
The system SHALL route `/` to `/users`, serve `/users`, `/apps`, `/security` and `/settings` inside the shell and `/login` outside it, show a not-found page inside the shell with a link back to Users for unknown paths, and catch render errors in an error page with "Something went wrong." and a Reload button. The design does not draw these two pages; they use the shell's type and tokens.

#### Scenario: Unknown path
- **WHEN** the admin opens `/reports`
- **THEN** the not-found page shows inside the shell with a link to Users

#### Scenario: Render error
- **WHEN** a page throws while rendering
- **THEN** "Something went wrong." shows with a Reload button, and the rest of the app is not left half drawn

#### Scenario: Signed out
- **WHEN** a signed-out visitor opens any shell route
- **THEN** `admin-auth`'s guard sends them to `/login`
