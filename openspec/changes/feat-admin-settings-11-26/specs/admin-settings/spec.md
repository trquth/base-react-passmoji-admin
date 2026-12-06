## ADDED Requirements

### Requirement: Independent sections
The Settings page SHALL have three cards (Tokens, Auto-block rules, Admin account), each with its own Save button that is enabled only when that card has unsaved changes.

#### Scenario: Save one section
- **WHEN** the admin changes the token lifetime and presses Save in Tokens
- **THEN** only token settings are sent and the other cards' unsaved edits are untouched

### Requirement: Token settings
The Tokens card SHALL offer Token lifetime as a single choice of 15 minutes, 1 hour (default) or 24 hours, and show the fixed format "20 emojis from a set of 30" as read-only text. A change SHALL apply only to tokens generated afterwards.

#### Scenario: Existing tokens unchanged
- **WHEN** the lifetime is changed from 1 hour to 24 hours
- **THEN** tokens already issued keep their original expiry

### Requirement: Auto-block rules
The Auto-block card SHALL offer Block after (3, 5 default, 10 failed attempts), Counted within (5 min, 15 min default, 1 hour), Block for (15 min default, 1 hour, 24 hours) and a checkbox "Double the block time each time the same IP is blocked again" (on by default).

#### Scenario: Applies to new attempts
- **WHEN** the rules are saved
- **THEN** they affect only failed attempts recorded afterwards, and the Security summary line updates

### Requirement: Admin inactivity timeout
The Admin account card SHALL offer "Sign out after inactivity": 15 minutes, 30 minutes (default), 1 hour or Never, affecting only the admin's own session.

#### Scenario: Idle sign-out
- **WHEN** the admin is inactive for the chosen time
- **THEN** the session ends and the app routes to `/login`

### Requirement: Regenerate admin passcode
"Make a new admin passcode" SHALL require confirmation, then show the new passcode once.

#### Scenario: Confirm
- **WHEN** the admin confirms "Make a new admin passcode?"
- **THEN** the old passcode stops working immediately, this device stays signed in, and every other device is signed out

#### Scenario: One-time view
- **WHEN** the new passcode is generated
- **THEN** a modal "Your new admin passcode" shows the 20 emojis, "This is the only time the full passcode is shown.", a "Copy passcode" button and "I've saved it"
