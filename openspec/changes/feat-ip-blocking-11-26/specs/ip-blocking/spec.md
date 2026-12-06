## ADDED Requirements

### Requirement: IP table
The Security page SHALL show a table with columns IP address (monospace, optional note), Failed, Last attempt, Apps tried (chips), Status and Actions, with search by IP and filter tabs All, Blocked (temporary + permanent), Watching and Trusted with live counts.

#### Scenario: Status labels
- **WHEN** a row is rendered
- **THEN** status reads "Watching · N of <limit>" (amber), "Blocked · <time left>" (red), "Blocked permanently" (solid red, white text) or "Trusted" (green)

#### Scenario: Over limit
- **WHEN** an IP's failed count is at or above the limit
- **THEN** the Failed number is red

### Requirement: Automatic blocking
The backend SHALL block an IP after N failed sign-ins within a window, for a duration, doubling the duration each time the same IP is blocked again if escalation is on. Trusted IPs SHALL never be blocked.

#### Scenario: Default rules
- **WHEN** no rule has been changed
- **THEN** 5 failures within 15 minutes block an IP for 15 minutes, doubling on repeat

#### Scenario: Summary line
- **WHEN** the page loads
- **THEN** it shows "Auto-block: after <N> failed attempts within <window>, an IP is blocked for <duration>, doubling each time it happens again." with an "Edit rules" link to Settings

### Requirement: Row actions
Watching rows SHALL offer Trust; temporarily blocked rows SHALL offer Unblock, Block permanently and Trust; permanently blocked rows SHALL offer Unblock; trusted rows SHALL offer Remove trust.

#### Scenario: Unblock
- **WHEN** the admin unblocks an IP
- **THEN** its failed attempts are reset, the row leaves the list and a toast says "<ip> unblocked. Its failed attempts were reset."

### Requirement: Block permanently
Permanent blocking SHALL require confirmation warning that everyone sharing the network (carrier, office) is blocked too.

#### Scenario: Confirm
- **WHEN** the admin confirms "Block <ip> permanently?"
- **THEN** every sign-in from that address is refused until unblocked

### Requirement: Trust an IP
"Trust an IP" SHALL open a modal with IP address (IPv4 or IPv6, validated) and an optional Note.

#### Scenario: Invalid IP
- **WHEN** the entered address is not a valid IP
- **THEN** an inline error is shown and nothing is saved

#### Scenario: Trusted
- **WHEN** a valid IP is saved
- **THEN** sign-ins from it are never blocked and it appears as "Trusted"

### Requirement: Empty state
With no entries the page SHALL show "No failed sign-ins" and "When someone enters a wrong passcode, their IP address shows up here."; with entries hidden by a filter it SHALL show "No IPs match".

#### Scenario: Nothing recorded
- **WHEN** the list is empty
- **THEN** the empty state is shown instead of the table
