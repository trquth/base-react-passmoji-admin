## ADDED Requirements

### Requirement: Color tokens
Colors SHALL be defined once as CSS variables in `src/styles/tokens.css` and never hard-coded in components.

| Token | Value | Use |
|---|---|---|
| `--navy-900` | `#142840` | sidebar, login brand panel |
| `--navy-700` | `#1E3A5F` | primary buttons, focus ring, selected borders |
| `--navy-50` | `#E6EDF5` | selected backgrounds, admin badge |
| `--bg` | `#F4F6F9` | page background |
| `--surface` | `#FFFFFF` | cards, modals |
| `--text` | `#12151C` | body text, dark buttons |
| `--text-2` | `#474D59` | labels |
| `--text-muted` | `#5B6270` | helper text |
| `--border` | `#E3E6EB` | card/table borders |
| `--border-input` | `#C9CED6` / `#D3D7DE` | inputs / secondary buttons |
| `--success` / `--success-bg` | `#116B3D` / `#E6F4EC` | active, trusted, saved |
| `--warning` / `--warning-bg` | `#A15C07` / `#FDF3E2` | watching, expiring, expired |
| `--danger` / `--danger-bg` | `#B42318` / `#FDECEA` | errors, revoked, blocked |
| `--neutral-bg` | `#EEF0F3` | "none" badges, empty slots |

#### Scenario: Contrast
- **WHEN** any text/background pair from the table is used
- **THEN** its contrast ratio is at least 4.5:1

#### Scenario: No literals
- **WHEN** a component stylesheet is linted
- **THEN** it contains no hex colors outside `tokens.css`

### Requirement: Typography
The UI SHALL use IBM Plex Sans (400, 500, 600, 700) with `system-ui` fallback and IBM Plex Mono (400, 500) for client IDs, secrets and IPs, loaded from Google Fonts with `display=swap`. Base size 15px, line-height 1.5; h1 28px/700; modal and section titles 17–22px/600–700; helper text 13–14px.

#### Scenario: Monospace values
- **WHEN** a client ID, secret or IP address is displayed
- **THEN** it uses IBM Plex Mono

### Requirement: Shape and spacing
Cards SHALL use 14px radius, 1px `--border`, 20–24px padding; buttons and inputs 10–12px radius; badges and chips fully rounded. Primary action buttons are at least 44px high (inputs on the login page 52px).

#### Scenario: Touch size
- **WHEN** any button, chip, filter tab or switch is rendered
- **THEN** its hit area is at least 44px tall

### Requirement: Buttons and badges
There SHALL be primary (navy fill, white text), dark (`--text` fill), secondary (white, 1px border), and danger (white, `#F1C4BF` border, `--danger` text) buttons, and status badges using the success/warning/danger/neutral pairs.

#### Scenario: Selected choice
- **WHEN** a single-choice chip or filter is selected
- **THEN** it has a 2px `--navy-700` border, `--navy-50` background and `aria-pressed="true"`

### Requirement: Icons
Icons SHALL be inline SVG, 24px grid, 2px stroke, round caps and joins, `currentColor`, decorative ones `aria-hidden="true"`, meaningful ones with an accessible name. Emoji are used only for tokens, never as UI icons. The app logo is a rounded square with a dotted path (five filled dots on a path, four faded dots).

#### Scenario: Icon-only button
- **WHEN** a button has only an icon
- **THEN** it has an `aria-label`

### Requirement: Focus and motion
Interactive elements SHALL show a 2px `--navy-700` outline with 2px offset on `:focus-visible` (white on navy surfaces). Looping animations SHALL be disabled under `prefers-reduced-motion`.

#### Scenario: Keyboard use
- **WHEN** the user tabs through a page
- **THEN** every control shows a visible focus ring in DOM order
