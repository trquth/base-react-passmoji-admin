## ADDED Requirements

### Requirement: Layout
The sign-in page SHALL be a 5fr / 7fr grid filling the screen: a navy panel on the left and a white side with the form column on the right. At 860px and under it SHALL be one column: the panel shrinks to the logo with 24px padding and the hero text is hidden.

#### Scenario: Panel and form column
- **WHEN** the page is drawn at desktop width
- **THEN** the left panel is `ACCENT_DEEP` (padding 48, content spaced top to bottom) with a 9% dot pattern, the logo and "Passmoji" (20/700), the 40/700 hero "One passcode for every app you use." (line height 1.15, at most 420px wide) and "Sign in once with Passmoji and pick up where you left off." (16px, `SIDEBAR_TEXT`); the right side is white (padding 48/24) with a form column at most 400px wide, gap 16

#### Scenario: Desktop
- **WHEN** the page opens at 1360px
- **THEN** the navy panel takes five parts and the white side seven, as board "1 · Sign in to an app"

#### Scenario: Phone
- **WHEN** the page opens at 390px wide
- **THEN** the logo bar sits on top and the form fills the width below it, as board "7 · Phone width"

### Requirement: Two modes
The page SHALL sign in an end user when the URL has `?app=<clientId>`, and an admin otherwise. A chip above the title shows a 28px tile (radius 8, 1.5px `ACCENT` border, the app's letter 13/700 in `ACCENT`) and the app's name (14px, `INK_SOFT`); for the admin it shows "P" and "Passmoji Admin".

#### Scenario: End user
- **WHEN** the page opens at `/login?app=pm_lexigram990_2c8e04`
- **THEN** it signs in to that app through `admin-auth`'s end-user call

#### Scenario: App name, blocked on API
- **WHEN** the page opens for an app and the API has no public way to look up the app
- **THEN** the chip is not shown; once the API offers the lookup, it shows "L · Lexigram990"

#### Scenario: Admin
- **WHEN** the page opens at `/login`
- **THEN** the chip shows "P · Passmoji Admin" and the help line is "Lost your admin passcode? How to recover the admin passcode", the last words a link (its address is not on the board: plain text until it is set)

### Requirement: Form
The form SHALL have the h1 "Sign in", a sentence, an Email field, a Passcode field that can be shown, a "Sign in" button and a help line. Sign in looks disabled (`aria-disabled`, `BORDER` fill, `MUTED` text, `not-allowed` cursor) until the email is valid and the passcode is not empty, and stays focusable.

#### Scenario: Sizes
- **WHEN** the form is drawn
- **THEN** the h1 is 28/700, the button 48px (radius 12, 16/600), the help line 14px muted, the gap 20px; fields are 52px tall, radius 12, 1px `BORDER_INPUT`, with a 14/500 label above and a 13px muted hint below; Email text is 16px and Passcode text 18px

#### Scenario: Copy and fields
- **WHEN** the page opens
- **THEN** it shows "Use the email your Passmoji admin added you with, and the passcode they sent you.", Email (placeholder "you@example.com", `autocomplete="username"`, hint "The email on your Passmoji account."), Passcode (`autocomplete="one-time-code"`, hint "Paste it exactly as you received it.") and, for an end user, "No passcode, or yours has expired? Ask your Passmoji admin for a new one."

#### Scenario: Show passcode
- **WHEN** the visitor picks the eye button (44px, inside the field's right edge, "Show passcode")
- **THEN** the passcode shows as text and the button becomes "Hide passcode" with `aria-pressed="true"`

#### Scenario: Invalid email
- **WHEN** the visitor submits with "linh@" in Email
- **THEN** the hint turns red with "Enter a full email address, like name@example.com.", the field gets a 2px `DANGER` border, `aria-invalid="true"`, and nothing is sent; typing clears it

#### Scenario: Empty passcode
- **WHEN** the visitor submits with a valid email and no passcode
- **THEN** nothing happens and nothing is sent

#### Scenario: Submit
- **WHEN** a valid email and a passcode are submitted, in either mode
- **THEN** both are sent (see `admin-auth`) and the loading modal shows "Signing you in…" / "This only takes a moment."

#### Scenario: Email refused by the API
- **WHEN** `POST /auth/signin` or `POST /auth/admin/signin` answers 422 `VALIDATION_ERROR` "Enter a full email address, like name@example.com."
- **THEN** the email hint shows that message in red as for an invalid email, and no attempt is counted

### Requirement: Wrong passcode
The page SHALL, on 401 `INVALID_CREDENTIALS`, clear the passcode, outline both fields with a 2px `DANGER` border, put focus back in the passcode, and show a red `role="alert"` above the fields: "That email and passcode don't match, or the passcode has expired. {n} attempts left before sign-in is paused for {block}." `{n}` is the API's `attemptsLeft`; `{block}` is the pause length from the API. The alert and borders clear when the visitor types.

#### Scenario: Alert look
- **WHEN** the alert shows
- **THEN** it is `DANGER` on `DANGER_SOFT`, with the alert icon, radius 10 and 14px text

#### Scenario: Attempts left
- **WHEN** `POST /auth/signin` answers 401 `INVALID_CREDENTIALS` "That email and passcode don't match, or the passcode has expired." with `attemptsLeft: 2`
- **THEN** the alert says "2 attempts left before sign-in is paused"

#### Scenario: One attempt left
- **WHEN** `POST /auth/signin` answers 401 `INVALID_CREDENTIALS` with `attemptsLeft: 1`
- **THEN** the alert says "1 attempt left" (singular)

#### Scenario: Pause length unknown
- **WHEN** the 401 `INVALID_CREDENTIALS` answer has no pause length (it does not yet: Blocked on API; the board says "15 minutes")
- **THEN** the sentence ends "…2 attempts left before sign-in is paused." with no "for …"

### Requirement: Paused
The page SHALL, on 429 `TOO_MANY_ATTEMPTS`, replace the form with a `role="alert"` block: the hourglass illustration, "Sign-in is paused for a while" (17/600) and "Too many wrong passcodes came from this network. Try again in {wait}. If you think this is a mistake, ask your Passmoji admin." (14px muted, at most 380px). `{wait}` is the wait time `admin-auth` reads. A permanent block (`retryAfterSeconds: null`) leaves out "Try again in {wait}."

#### Scenario: Temporary block
- **WHEN** `POST /auth/signin` answers 429 `TOO_MANY_ATTEMPTS` "Sign-in is paused for a while." with `retryAfterSeconds: 700`
- **THEN** the page says "Try again in 12 minutes." and shows no fields

#### Scenario: Permanent block
- **WHEN** `POST /auth/signin` answers 429 `TOO_MANY_ATTEMPTS` with `retryAfterSeconds: null`
- **THEN** the page says "Too many wrong passcodes came from this network. If you think this is a mistake, ask your Passmoji admin."

### Requirement: Signed in
The page SHALL, on success, show, in a `role="status"`, the shield illustration, "You're signed in" (22/700) and the API's message ("Taking you back to Lexigram990…"), then send the browser to the returned `redirectUri`. For an admin it says "Opening Passmoji Admin…" and opens the page they asked for, or Users.

#### Scenario: End user done
- **WHEN** `POST /auth/signin` answers 200 with `redirectUri` and "Taking you back to Lexigram990…"
- **THEN** the browser goes to the app's redirect address

#### Scenario: Admin done
- **WHEN** `POST /auth/admin/signin` answers 200
- **THEN** the admin lands on the page they first asked for, or `/users`

### Requirement: App turned off or unknown
The page SHALL show the API's message in the alert when the app is turned off (403 `FORBIDDEN`) or unknown (404 `NOT_FOUND`), and keep the fields.

#### Scenario: Unknown app
- **WHEN** `POST /auth/signin` answers 404 `NOT_FOUND` "App not found."
- **THEN** that sentence shows in the alert and the fields are kept

#### Scenario: Turned off
- **WHEN** `POST /auth/signin` answers 403 `FORBIDDEN` "Sign-in to PicLingo is turned off."
- **THEN** that sentence shows in the alert and no attempt is counted

### Requirement: Accessibility and motion
The page SHALL give every field a visible label, announce the alert and status blocks, show a 2px `ACCENT` focus outline with offset 2, and stop motion under `prefers-reduced-motion`.

#### Scenario: Wrong passcode announced
- **WHEN** a wrong passcode is submitted
- **THEN** a screen reader reads the alert and focus is in the empty passcode field
