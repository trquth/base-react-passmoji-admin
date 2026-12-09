## ADDED Requirements

### Requirement: Project scaffold
The system SHALL use the stack, scripts and folder layout of `base-react-piclingo-admin` (see `docs/ai-rules/architecture.md`): pnpm 12, Node from `.nvmrc`, React 19, Tailwind v4, shadcn on Radix, zustand, axios, react-router 7 and Vitest. The API base URL MUST default to `/api`, and the dev server MUST proxy `/api` to `VITE_API_PROXY` (default `http://localhost:3000`).

#### Scenario: Fresh clone
- **WHEN** a developer runs `nvm use`, `pnpm install` and `pnpm start`
- **THEN** the admin opens on `http://localhost:5173` and its `/api` calls reach the local API without CORS errors

#### Scenario: Build gate
- **WHEN** `pnpm build` runs
- **THEN** it type-checks, runs the unit tests and builds into `dist/`, and stops on the first failure

#### Scenario: Layer rule
- **WHEN** a file under `src/pages` or `src/components` imports from `services/`, `repositories/` or `container/`
- **THEN** `layers.test.ts` fails and names the file

### Requirement: Design tokens as the only source of colour
The system SHALL define the Navy Vault palette once in `ColorSchema` (`src/constants/app-colors.ts`), together with every extra colour the boards use (see `docs/ai-rules/design-guidelines.md`), and components MUST use those tokens, never raw hex or Tailwind palette colours. Text pairs MUST keep a contrast of at least 4.5:1; white on accent is 11.5:1.

#### Scenario: Navy Vault values
- **WHEN** `ColorSchema` is compared with the Color board
- **THEN** it has accent `#1E3A5F`, accent deep `#142840`, accent soft `#E6EDF5`, ground `#F4F6F9`, surface `#FFFFFF`, ink `#12151C`, muted `#5B6270`, border `#E3E6EB`, success `#116B3D`, warning `#A15C07`, danger `#B42318`

#### Scenario: Token sync
- **WHEN** a colour changes in `ColorSchema`
- **THEN** `pnpm sync-colors` regenerates the `--color-w-*` variables in `styles/app.css` and no component edit is needed

#### Scenario: Contrast guard
- **WHEN** a text pair drops under 4.5:1
- **THEN** `app-colors.test.ts` fails

#### Scenario: One palette
- **WHEN** the app is built
- **THEN** it ships Navy Vault only: the Color board's other five palettes and its "Use this palette" and "Copy as CSS variables" tools are not built

### Requirement: Typography
The system SHALL use IBM Plex Sans (400, 500, 600, 700) for all text and IBM Plex Mono (400, 500) for client IDs, secrets, IP addresses, redirect addresses and the version, self-hosted with Latin, Latin Extended and Vietnamese glyphs, with the type roles in `AppTypography`. Figures use `tabular-nums`.

#### Scenario: Type roles
- **WHEN** `AppTypography` is compared with the Fonts board
- **THEN** it has page title 28/700, section 17/600, modal title 18/700, body 15/400 at 1.5, table 14, small 13/500, badge 12/600, mono 13/400, and the roles the screen boards add (login hero 40/700, passcode input 18, emoji tile 22)

#### Scenario: Offline fonts
- **WHEN** the admin loads with Google Fonts blocked
- **THEN** every text still renders in Plex

#### Scenario: Vietnamese name
- **WHEN** a user named "Nguyễn Thị Hằng" is listed
- **THEN** every diacritic renders in Plex Sans, with no fallback glyphs

#### Scenario: Mono for identifiers
- **WHEN** an ID such as `usr_8f3a21c9` or a hex value is shown
- **THEN** it renders in Plex Mono, where "0O" and "1lI" can be told apart

### Requirement: Icons
The system SHALL draw interface icons from lucide through `AppIcons` (24 grid, stroke 2, round caps and joins, 16–20px, colour from `currentColor`) and MUST NOT use emoji as icons. `AppIcons` SHALL name every icon a screen board draws, including the sidebar icons and Eye / Eye-off, whatever the Icons board's "In use" / "Planned" flag says. Tone: amber for "take care" (`alert`, `alert-circle`, `clock-alert`), red for blocked or risky (`ban`, `alert-octagon`), navy for information.

#### Scenario: Icon colour
- **WHEN** an icon sits inside text or a button
- **THEN** it takes that text colour, and warning icons take their tone on a soft tile

#### Scenario: Decorative icon
- **WHEN** an icon has no button of its own
- **THEN** it is `aria-hidden`, and an icon-only button has an `aria-label`

### Requirement: Brand art
The system SHALL provide the app icon "pattern 7", the logo and the favicon as on the Icons board. The app icon is a 3 × 3 unlock pattern on a 64 grid (dots at 18, 32 and 46), swiped 1-2-3-6-9 like a 7 on a digital clock: white strokes (width 4) and dots on accent, corner radius 14, a ring (r 7.5) on the start dot, active dots r 4.2, inactive dots r 2.6 at 40% opacity. The logo is the same pattern inverted (white tile, navy strokes, no ring). Decorative art is `aria-hidden`.

#### Scenario: Favicon
- **WHEN** the admin opens in a browser tab
- **THEN** the tab shows the "pattern 7" app icon from `public/brand/app-icon.svg`

#### Scenario: Logo
- **WHEN** the logo is drawn at 36px beside the product name
- **THEN** it shows the inverted pattern next to "Passmoji" in 17/700

### Requirement: Illustrations
The system SHALL provide, as SVG components in `components/brand/SpotIllustrations.tsx`, the five illustrations the Icons board marks "In use", the 56px confirm minis the modals draw, and the sign-in page's hourglass and shield. The illustrations marked "Planned" and the Security board's shield-with-check SHALL be added by the change that first shows them, copied from their board.

#### Scenario: Accessible name
- **WHEN** an illustration carries meaning
- **THEN** it has an accessible name such as "Illustration: Code sent"

#### Scenario: Planned ones
- **WHEN** the Icons board marks Welcome, No users yet, Signed out or New device "Planned"
- **THEN** it is not built here

#### Scenario: The five in use
- **WHEN** the illustrations are compared with the Icons board
- **THEN** Code sent (envelope with a green check), Code expired (hourglass with an amber clock), Code not sent (paper plane with a red cross), No results and All apps connected are each 160 × 120 with a navy 3px line, a soft blue blob behind and one status badge in a corner

#### Scenario: Confirm minis
- **WHEN** a confirm modal draws its 56px mini
- **THEN** it uses viewBox 64: a soft-blue disc, a white triangle or door, and for warnings a corner badge in amber or red

#### Scenario: Illustration in a modal
- **WHEN** an outcome modal shows an illustration
- **THEN** the illustration has `role="img"` and an `aria-label` that says what happened

#### Scenario: Planned illustration
- **WHEN** a screen needs an illustration that is not yet built
- **THEN** it copies the SVG from the Icons board into `SpotIllustrations.tsx` instead of redrawing it

### Requirement: Loading primitives
The system SHALL provide four loading primitives, `BrandLoader`, `WSpinner`, `WProgress` and `WSkeleton`, all stopping their motion under `prefers-reduced-motion`.

#### Scenario: Brand loader
- **WHEN** `BrandLoader` shows
- **THEN** the app icon's "7" draws itself dot by dot (2.2s loop, dots 0.3s apart), in a `role="status"` with a label such as "Signing you in…"; 72px on its own, 64px in the loading modal

#### Scenario: Spinner
- **WHEN** `WSpinner` shows
- **THEN** it is a ring (track `ACCENT_SOFT`, arc `ACCENT`, 0.8s turn) at 24px, or 16px inline, and white on a primary button

#### Scenario: Progress and skeleton
- **WHEN** `WProgress` or `WSkeleton` shows
- **THEN** `WProgress` is a 4px bar with a moving segment when the length is unknown, or an 8px filled bar with `aria-valuenow` and its label ("Sending codes · 2 of 3 users") for batches; `WSkeleton` is shimmering blocks (1.4s) in the shape of the real layout, `aria-hidden`

#### Scenario: Reduced motion
- **WHEN** the system asks for reduced motion
- **THEN** the brand loader shows the finished "7", the spinner and skeleton stand still, and the moving bar stops

#### Scenario: Skeleton shape
- **WHEN** a list loads
- **THEN** its skeleton has the same rows, avatars and slot grid as the loaded list, so nothing jumps when data arrives

#### Scenario: Unknown length
- **WHEN** the wait has no known length
- **THEN** `WProgress` shows the moving bar with `role="progressbar"` and no `aria-valuenow`

### Requirement: Common components
The system SHALL provide the common `W*` components listed in `docs/ai-rules/design-guidelines.md`, built on shadcn primitives, with real buttons, inputs and labels, a visible 2px focus ring (accent, offset 2), and hit areas of at least 44px (40px for inline table buttons).

#### Scenario: Pending button
- **WHEN** a `WButton` is `pending`
- **THEN** it keeps its width, shows a spinner and an -ing label ("Saving…", "Sending…"), is disabled, sets `aria-busy="true"`, and ignores further clicks

#### Scenario: Choice group
- **WHEN** a choice in `WChoiceGroup` is selected
- **THEN** it has `aria-pressed="true"`, a 2px accent border and the accent-soft fill, and the others `false`

#### Scenario: Segmented filter with counts
- **WHEN** `WSegmented` gets options with counts
- **THEN** each option shows its label and a count pill, and the selected one is raised with the active-pill shadow

#### Scenario: Checkbox row
- **WHEN** a `WCheckbox` is drawn
- **THEN** its box is 18px in accent and the whole row, label included, is a 44px hit area

#### Scenario: Close button
- **WHEN** a modal shows a close button
- **THEN** it is a 44 × 44 icon button with `aria-label="Close"`, pulled into the corner with negative margin so the title stays aligned

#### Scenario: Emoji grid
- **WHEN** `WEmojiGrid` gets 20 emojis
- **THEN** it shows them as 10 × 2 tiles (radius 9, emoji 22px) in a group named by the caller ("Token, 20 emojis" or "Passcode, 20 emojis"), and five rows of four under 480px

#### Scenario: Masked code
- **WHEN** `WMaskedCode` gets a code
- **THEN** it shows only the first three emojis and " •••"

### Requirement: Emoji code rules
The system SHALL know the API's fixed set of 30 emojis (🍎 🍌 🍇 🍉 🍒 🍋 🥕 🌽 🍄 🌵 🌻 🌙 ⭐ 🌞 💧 🧊 🔥 🌈 ⚡ 🎈 🎁 🎵 🔔 🔑 ⚓ 🚀 🚲 🐱 🐶 🐢) and read a code the way the API does (`parseEmojiCode`): drop whitespace and the VS16 variation selector, split by grapheme, and accept only exactly 20 emojis, all from the set and all different. `EmojiCodeUtil.mask` SHALL return the first three emojis and " •••". A code MUST NOT be written to storage, a store, a log or a URL.

#### Scenario: Pasted with spaces
- **WHEN** a code is pasted with spaces between the emojis
- **THEN** it is read as the same 20 emojis

#### Scenario: Not a valid code
- **WHEN** the text holds 19 emojis, a repeated emoji, or one outside the set
- **THEN** the code is not valid and nothing is sent

#### Scenario: Mask
- **WHEN** `mask` gets a 20-emoji code starting 🚀🍉🔑
- **THEN** it returns "🚀🍉🔑 •••"

### Requirement: Component gallery
The system SHALL provide a development-only page at `/_components` that shows every common component, loading primitive, illustration and icon in each state, for comparison with the boards at 1280px. It MUST NOT be reachable in a production build.

#### Scenario: Development
- **WHEN** the app runs with `pnpm start`
- **THEN** `/_components` lists the components with their states

#### Scenario: Production
- **WHEN** the app is built for production
- **THEN** `/_components` falls through to the 404 route
