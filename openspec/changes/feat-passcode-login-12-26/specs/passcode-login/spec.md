## ADDED Requirements

### Requirement: Layout
The sign-in page SHALL be a 5fr / 7fr grid. The left panel is `ACCENT_DEEP` with a 9% dot pattern, the logo and "Passmoji", the 40/700 hero "One passcode for every app you use." and "Sign in once with Passmoji and pick up where you left off." The right side is white with a form at most 400px wide. At 860px and under it SHALL be one column: the panel shrinks to the logo with 24px padding and the hero text is hidden.

#### Scenario: Phone
- **WHEN** the page opens at 390px wide
- **THEN** the logo bar sits on top and the form fills the width below it, as board "7 · Phone width"

### Requirement: Two modes
The page SHALL sign in an end user when the URL has `?app=<clientId>`, and an admin otherwise. The chip above the title shows the app's letter tile and name, or "P · Passmoji Admin" for the admin.

#### Scenario: End user
- **WHEN** the page opens at `/login?app=pm_lexigram990_2c8e04`
- **THEN** it signs in to that app through `admin-auth`'s end-user call

#### Scenario: App name, blocked on API
- **WHEN** the page opens for an app and the API has no public way to look up the app
- **THEN** the chip is not shown; once the API offers the lookup, it shows "L · Lexigram990"

#### Scenario: Admin
- **WHEN** the page opens at `/login`
- **THEN** the chip shows "P · Passmoji Admin" and the help line is "Lost your admin passcode? How to recover the admin passcode"

### Requirement: Form
The form SHALL have a title, an Email field, a Passcode field that can be shown, a 48px "Sign in" button and a help line. Sign in looks disabled (`aria-disabled`, `BORDER` fill, `MUTED` text) until the email is valid and the passcode is not empty.

#### Scenario: Copy and fields
- **WHEN** the page opens
- **THEN** it shows the h1 "Sign in", "Use the email your Passmoji admin added you with, and the passcode they sent you.", Email (placeholder "you@example.com", hint "The email on your Passmoji account."), Passcode (52px, `autocomplete="one-time-code"`, 18px text, hint "Paste it exactly as you received it.") and "No passcode, or yours has expired? Ask your Passmoji admin for a new one."

#### Scenario: Show passcode
- **WHEN** the visitor picks the eye button ("Show passcode")
- **THEN** the passcode shows as text, the button becomes "Hide passcode" with `aria-pressed="true"`

#### Scenario: Invalid email
- **WHEN** the visitor submits with "linh@" in Email
- **THEN** the hint turns red with "Enter a full email address, like name@example.com.", the field gets a 2px `DANGER` border, and nothing is sent

#### Scenario: Email sent
- **WHEN** a valid email and a passcode are submitted, in either mode
- **THEN** both are sent (see `admin-auth`; API sync 12-08)

#### Scenario: Email refused by the API
- **WHEN** the API answers `VALIDATION_ERROR` "Enter a full email address, like name@example.com."
- **THEN** the email hint shows that message in red as for an invalid email, and no attempt is counted

#### Scenario: Submit
- **WHEN** a valid email and a passcode are submitted
- **THEN** the loading modal shows "Signing you in…" / "This only takes a moment."

### Requirement: Wrong passcode
On `INVALID_CREDENTIALS` the page SHALL clear the passcode, outline it red, put focus back in it, and show a `role="alert"`: "That email and passcode don't match, or the passcode has expired. {n} attempts left before sign-in is paused for {block}." ("1 attempt left"). `{n}` is the API's `attemptsLeft`; `{block}` is the pause length from the API. The alert clears when the visitor types.

#### Scenario: Attempts left
- **WHEN** the API answers with `attemptsLeft: 2`
- **THEN** the alert says "2 attempts left before sign-in is paused"

#### Scenario: Pause length unknown
- **WHEN** the API sends no pause length (it does not yet: Blocked on API)
- **THEN** the sentence ends "…2 attempts left before sign-in is paused." with no "for …"

### Requirement: Paused
On `TOO_MANY_ATTEMPTS` the form SHALL be replaced by the hourglass illustration, "Sign-in is paused for a while" and "Too many wrong passcodes came from this network. Try again in {wait}. If you think this is a mistake, ask your Passmoji admin." with `{wait}` from `retryAfterSeconds` ("12 minutes"). A permanent block leaves out "Try again in {wait}."

#### Scenario: Temporary block
- **WHEN** the API answers 429 with `retryAfterSeconds: 700`
- **THEN** the page says "Try again in 12 minutes." and shows no fields

### Requirement: Signed in
On success the page SHALL show the shield illustration, "You're signed in" and the API's message ("Taking you back to Lexigram990…") in a `role="status"`, then send the browser to the returned `redirectUri`. For an admin it says "Opening Passmoji Admin…" and opens the page they asked for, or Users.

#### Scenario: End user done
- **WHEN** the end-user sign-in succeeds
- **THEN** the browser goes to the app's redirect address

### Requirement: App turned off or unknown
The page SHALL show the API's message in the alert when the app is turned off (403) or unknown (404), and keep the fields.

#### Scenario: Turned off
- **WHEN** the API answers "Sign-in to PicLingo is turned off."
- **THEN** that sentence shows in the alert and no attempt is counted

### Requirement: Exact values
The page SHALL match the Login boards: inputs and Sign in radius 12, alert radius 10 on `DANGER_SOFT`, chip 999 radius on `ACCENT_SOFT`, title 28/700, form gap 20.

#### Scenario: Pixel check
- **WHEN** the page is compared with board "1 · Sign in to an app" at 1360px
- **THEN** sizes, colours and copy match
