## ADDED Requirements

### Requirement: Rules banner
The Security page is for Owners only (see `admin-accounts`' role limits; API sync 12-08). It SHALL be titled "Security" with "IP addresses with failed sign-ins. Passmoji blocks them automatically; you can unblock, block for good, or trust an address." and "+ Trust an IP", followed by an `ACCENT_SOFT` banner with the shield icon that states the saved auto-block rules in the design's words, and an "Edit rules" link to Settings' auto-block card.

#### Scenario: Default rules
- **WHEN** the rules are 5 attempts, 15 minutes, 15 minutes, escalate on
- **THEN** the banner says "Auto-block: after 5 failed attempts within 15 minutes, an IP is blocked for 15 minutes, doubling each time it happens again."

#### Scenario: Changed rules
- **WHEN** the rules are 3 attempts, 1 hour, 24 hours, escalate off
- **THEN** the banner says "Auto-block: after 3 failed attempts within 1 hour, an IP is blocked for 24 hours."

### Requirement: IP list
The page SHALL list `GET /admin/security/ips?filter` in a table with IP address (mono, with the note below it), Failed (red when at or over the limit), Last attempt ("2 min ago" or "—"), Apps tried (letter chip and name, or "—"), Status and Actions. A search ("Search IP address") narrows the rows on the page; a segmented "Filter by status" (All, Blocked, Watching, Trusted) asks the API and shows its counts.

#### Scenario: Status badges
- **WHEN** rows are watch, temp, perm and trusted
- **THEN** their badges say "Watching · 3 of 5" (amber), "Blocked · 12 min left" (light red), "Blocked permanently" (solid red, white text) and "Trusted" (green)

### Requirement: Actions per state
Each row SHALL offer only the actions for its state: Watching → "Trust", red "Block"; Blocked for a while → "Unblock", red "Block permanently"; Blocked permanently → "Unblock"; Trusted → "Remove trust". Unblock calls `DELETE /admin/security/ips/:ip/block` and Remove trust calls `DELETE /admin/security/ips/:ip/trust` (IP URL-encoded). When the API answers 404 ("This IP is not blocked." / "This IP is not trusted."), an error toast shows its message and the list reloads (API sync 12-08).

#### Scenario: Unblock
- **WHEN** the admin unblocks a blocked IP
- **THEN** "Unblocking IP…" shows, the toast says "{ip} unblocked. Its failed attempts were reset." and the row stays as "Watching · 0 of {limit}"

#### Scenario: Remove trust
- **WHEN** the admin removes trust
- **THEN** "Removing trust…" shows, the row leaves the list and the toast says "{ip} is no longer trusted."

#### Scenario: Trust from a row
- **WHEN** the admin picks "Trust" on a watched row
- **THEN** no modal opens: `POST /admin/security/ips/trust {ip}` runs with "Trusting IP…", the toast says "{ip} is now trusted." and the row shows "Trusted" (design sync 12-08; replaces opening the Trust modal)

### Requirement: Block permanently
"Block" and "Block permanently" SHALL confirm with "Block {ip} permanently?", "Every sign-in from this address is refused until you unblock it. Everyone sharing this network, such as a mobile carrier or an office, is blocked too.", Cancel / red "Block permanently", then `POST /admin/security/ips/:ip/block` with "Blocking IP…" and the toast "{ip} is blocked permanently."

#### Scenario: Blocked
- **WHEN** the admin confirms
- **THEN** the row shows "Blocked permanently" with only "Unblock"

### Requirement: Trust an IP
"+ Trust an IP" SHALL open a modal with "Sign-ins from this address are never blocked.", "IP address" (mono, placeholder "e.g. 203.0.113.10"), "Note" ("Optional, so you remember whose it is", at most 200 characters) and Cancel / "Trust IP". An address that is not IPv4 or IPv6 shows "Enter a valid IPv4 or IPv6 address." The API's messages ("This IP is already trusted.") show in the same alert. Success shows "Trusting IP…" and the toast "{ip} is now trusted."

#### Scenario: IPv6
- **WHEN** the admin trusts `2001:db8::1`
- **THEN** it is sent as is and the row shows "Trusted"

#### Scenario: Bad address
- **WHEN** the admin enters `300.1.2.3`
- **THEN** the alert says "Enter a valid IPv4 or IPv6 address." and nothing is sent

### Requirement: Empty states
The page SHALL show "No failed sign-ins" / "When someone enters a wrong passcode, their IP address shows up here." (shield-check illustration) when there are no IPs, and "No IPs match" / "Try another IP address, or pick another filter." when a search or filter hides every row. The no-match state has no button (design sync 12-08).

#### Scenario: Nothing yet
- **WHEN** the API returns no IPs for All
- **THEN** "No failed sign-ins" shows

### Requirement: Exact values
The page SHALL match the Security boards: table min-width 980 on phones, IP text mono 14/500 (design sync 12-08), Failed 600, solid danger badge `DANGER` with white text, Apps tried chips 22px with radius 6 and an 11/700 letter beside the 13px app name.

#### Scenario: Pixel check
- **WHEN** the page is compared with board "1 · Blocked and watched IPs" at 1360px
- **THEN** sizes, colours and copy match, except the unblocked row staying as Watching (known deviation)
