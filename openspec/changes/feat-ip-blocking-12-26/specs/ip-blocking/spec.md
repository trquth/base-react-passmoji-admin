## ADDED Requirements

### Requirement: Rules banner
The system SHALL show Owners only (see `admin-accounts`' role limits) a Security page titled "Security" with "IP addresses with failed sign-ins. Passmoji blocks them automatically; you can unblock, block for good, or trust an address." and "+ Trust an IP", followed by a banner that states the saved auto-block rules from `GET /admin/settings` in the design's words, and an "Edit rules" link to Settings' auto-block card.

#### Scenario: Banner look
- **WHEN** the banner is drawn
- **THEN** it has padding 12/16, radius 12, 14px `ACCENT_DEEP` text on `ACCENT_SOFT`, wraps, starts with the shield icon, and "Edit rules" is a 44px tall 600 link

#### Scenario: Default rules
- **WHEN** the rules are 5 attempts, 15 minutes, 15 minutes, escalate on
- **THEN** the banner says "Auto-block: after 5 failed attempts within 15 minutes, an IP is blocked for 15 minutes, doubling each time it happens again."

#### Scenario: Changed rules
- **WHEN** the rules are 3 attempts, 1 hour, 24 hours, escalate off
- **THEN** the banner says "Auto-block: after 3 failed attempts within 1 hour, an IP is blocked for 24 hours."

### Requirement: IP list
The system SHALL list `GET /admin/security/ips?filter` in a table with IP address (mono, with the note below it), Failed (red when at or over the limit), Last attempt ("2 min ago" or "—"), Apps tried (letter chip and name, or "—"), Status and Actions. A search ("Search IP address") narrows the rows on the page; a segmented "Filter by status" (All, Blocked, Watching, Trusted) asks the API and shows its counts. While loading it shows skeleton rows; on failure, the error and a Retry button.

#### Scenario: Counts and apps from the API
- **WHEN** `GET /admin/security/ips` answers
- **THEN** the Blocked count (`counts.blocked`) covers both temporary and permanent blocks, and "Apps tried" may list "Passmoji Admin" (a wrong admin passcode counts against the IP), shown as any other app name

#### Scenario: Card and toolbar
- **WHEN** the page is drawn
- **THEN** the table sits in a white card (radius 14) under a toolbar like Users', the card's hidden h2 is "IP addresses", and the search has the hidden label "Search IP"

#### Scenario: Status badges
- **WHEN** rows are watch, temp, perm and trusted
- **THEN** their badges say "Watching · 3 of 5" (amber), "Blocked · 12 min left" (light red), "Blocked permanently" (solid red, white text) and "Trusted" (green)

### Requirement: Actions per state
The system SHALL offer on each row only the actions for its state: Watching → "Trust", red "Block"; Blocked for a while → "Unblock", red "Block permanently"; Blocked permanently → "Unblock"; Trusted → "Remove trust". Unblock calls `DELETE /admin/security/ips/:ip/block` and Remove trust calls `DELETE /admin/security/ips/:ip/trust` (IP URL-encoded).

#### Scenario: Already changed elsewhere
- **WHEN** `DELETE /admin/security/ips/:ip/block` answers 404 `NOT_FOUND` "This IP is not blocked.", or `DELETE /admin/security/ips/:ip/trust` answers 404 `NOT_FOUND` "This IP is not trusted."
- **THEN** an error toast shows that message and the list reloads

#### Scenario: Unblock
- **WHEN** the admin unblocks a blocked IP and `DELETE /admin/security/ips/:ip/block` answers 200
- **THEN** "Unblocking IP…" shows, the toast says "{ip} unblocked. Its failed attempts were reset." and the row stays as "Watching · 0 of {limit}"

#### Scenario: Remove trust
- **WHEN** the admin removes trust and `DELETE /admin/security/ips/:ip/trust` answers 204
- **THEN** "Removing trust…" shows, the row leaves the list and the toast says "{ip} is no longer trusted."

#### Scenario: Trust from a row
- **WHEN** the admin picks "Trust" on a watched row
- **THEN** no modal opens: `POST /admin/security/ips/trust {ip}` runs with "Trusting IP…", the toast says "{ip} is now trusted." and the row shows "Trusted"

### Requirement: Block permanently
The system SHALL confirm "Block" and "Block permanently" with "Block {ip} permanently?", "Every sign-in from this address is refused until you unblock it. Everyone sharing this network, such as a mobile carrier or an office, is blocked too.", Cancel / red "Block permanently", then `POST /admin/security/ips/:ip/block` with "Blocking IP…" and the toast "{ip} is blocked permanently."

#### Scenario: Blocked
- **WHEN** the admin confirms
- **THEN** the row shows "Blocked permanently" with only "Unblock"

### Requirement: Trust an IP
The system SHALL open a modal from "+ Trust an IP" with "Sign-ins from this address are never blocked.", "IP address" (mono, placeholder "e.g. 203.0.113.10"), "Note" ("Optional, so you remember whose it is", at most 200 characters) and Cancel / "Trust IP". An address that is not IPv4 or IPv6 shows "Enter a valid IPv4 or IPv6 address." The API's messages show in the same alert. Success shows "Trusting IP…" and the toast "{ip} is now trusted."

#### Scenario: Already trusted
- **WHEN** `POST /admin/security/ips/trust` answers 422 `UNPROCESSABLE` "This IP is already trusted."
- **THEN** the alert shows that message and the fields are kept

#### Scenario: IPv6
- **WHEN** the admin trusts `2001:db8::1`
- **THEN** it is sent as is and the row shows "Trusted"

#### Scenario: Bad address
- **WHEN** the admin enters `300.1.2.3`
- **THEN** the alert says "Enter a valid IPv4 or IPv6 address." and nothing is sent

### Requirement: Toast copy written in the client
The system SHALL write the success toasts of this page in the client, from the IP it sent, and SHALL NOT show the envelope's `message`: `POST /admin/security/ips/trust` and `POST /admin/security/ips/:ip/block` answer `message: "OK"`, `DELETE /admin/security/ips/:ip/trust` answers 204 with no body, and only `DELETE /admin/security/ips/:ip/block` has its own message. Error toasts and alerts show the API's message.

#### Scenario: Trust toast
- **WHEN** `POST /admin/security/ips/trust {ip: "203.0.113.10"}` answers 200 with `message: "OK"`
- **THEN** the toast says "203.0.113.10 is now trusted.", never "OK"

#### Scenario: Unblock toast
- **WHEN** `DELETE /admin/security/ips/203.0.113.10/block` answers 200 "203.0.113.10 unblocked. Its failed attempts were reset."
- **THEN** the toast says "203.0.113.10 unblocked. Its failed attempts were reset.", built in the client (the same words as the API's)

### Requirement: Empty states
The page SHALL show "No failed sign-ins" / "When someone enters a wrong passcode, their IP address shows up here." (the shield-with-check illustration, shown for both states) when there are no IPs, and "No IPs match" / "Try another IP address, or pick another filter." when a search or filter hides every row. The no-match state has no button.

#### Scenario: Nothing yet
- **WHEN** the API returns no IPs for All
- **THEN** "No failed sign-ins" shows

### Requirement: Exact values
The page SHALL match the Security boards: table min-width 980 on phones, IP text mono 14/500, Failed 600 (`INK`, or `DANGER` at the limit), the count pills tinted when on (All `ACCENT_SOFT`, Blocked `DANGER_SOFT`, Watching `WARNING_SOFT`, Trusted `SUCCESS_SOFT`), solid danger badge `DANGER` with white text, Apps tried chips 22px with radius 6 and an 11/700 letter beside the 13px app name.

#### Scenario: Pixel check
- **WHEN** the page is compared with board "1 · Blocked and watched IPs" at 1360px
- **THEN** sizes, colours and copy match, except the unblocked row staying as Watching (known deviation)
