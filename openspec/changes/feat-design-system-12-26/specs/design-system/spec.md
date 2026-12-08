## ADDED Requirements

### Requirement: Project scaffold
The system SHALL use the stack, scripts and folder layout of `base-react-piclingo-admin` (see `docs/ai-rules/architecture.md`): pnpm 12, Node from `.nvmrc`, React 19, Tailwind v4, shadcn on Radix, zustand, axios, react-router 7, Vitest and Playwright. The API base URL MUST default to `/api`, and the dev server MUST proxy `/api` to `VITE_API_PROXY` (default `http://localhost:3000`).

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
The system SHALL define the Navy Vault palette once in `ColorSchema` (`src/constants/app-colors.ts`), including the extra colours the boards use, and components MUST use those tokens, never raw hex or Tailwind palette colours. Text pairs MUST keep a contrast of at least 4.5:1.

#### Scenario: Token sync
- **WHEN** a colour changes in `ColorSchema`
- **THEN** `pnpm sync-colors` regenerates the `--color-w-*` variables and no component edit is needed

#### Scenario: Contrast guard
- **WHEN** a text pair drops under 4.5:1
- **THEN** `app-colors.test.ts` fails

### Requirement: Typography
The system SHALL use IBM Plex Sans (400, 500, 600, 700) for all text and IBM Plex Mono (400, 500) for client IDs, secrets, IP addresses, redirect addresses and the version, self-hosted with Latin, Latin Extended and Vietnamese glyphs, with the sizes in `AppTypography`: page title 28/700, section 17/600, modal title 18/700, body 15/400 at 1.5, table 14, small 13/500, badge 12/600, mono 13.

#### Scenario: Offline fonts
- **WHEN** the admin loads with Google Fonts blocked
- **THEN** every text still renders in Plex

#### Scenario: Vietnamese name
- **WHEN** a user named "Nguyễn Thị Hoa" is listed
- **THEN** every diacritic renders in Plex Sans, with no fallback glyphs

### Requirement: Icons and brand art
The system SHALL draw interface icons from lucide through `AppIcons` (stroke 2, 16–20px) and MUST NOT use emoji as icons. The logo, the app icon "pattern 7", the brand loader and the spot illustrations SHALL match the Icons board. Decorative art is `aria-hidden`; motion stops under `prefers-reduced-motion`.

#### Scenario: Reduced motion
- **WHEN** the system asks for reduced motion
- **THEN** the brand loader shows the finished pattern without drawing it

#### Scenario: Favicon
- **WHEN** the admin opens in a browser tab
- **THEN** the tab shows the "pattern 7" app icon

### Requirement: Common components
The system SHALL provide the common `W*` components listed in design-guidelines, built on shadcn primitives, with real buttons, inputs and labels, a visible 2px focus ring, and hit areas of at least 44px (40px for inline table buttons).

#### Scenario: Pending button
- **WHEN** a `WButton` is `pending`
- **THEN** it keeps its width, shows a spinner and an -ing label ("Saving…"), and ignores further clicks

#### Scenario: Choice group
- **WHEN** a choice in `WChoiceGroup` is selected
- **THEN** it has `aria-pressed="true"` and the others `false`

#### Scenario: Segmented filter with counts
- **WHEN** `WSegmented` gets options with counts
- **THEN** each option shows its label and a count pill, and the selected one is raised with the active-pill shadow

#### Scenario: Emoji grid
- **WHEN** `WEmojiGrid` gets 20 emojis
- **THEN** it shows them as 10 × 2 tiles (radius 9, emoji 22px) with the whole code as the accessible name, and five rows of four under 480px

#### Scenario: Masked code
- **WHEN** `WMaskedCode` gets a code
- **THEN** it shows only the first three emojis and " •••"

### Requirement: Emoji code rules
The system SHALL know the fixed set of 30 emojis and read a code the way the API does: split by grapheme, drop spaces and the VS16 variation selector. `EmojiCodeUtil.mask` SHALL return the first three emojis and " •••".

#### Scenario: Pasted with spaces
- **WHEN** a code is pasted with spaces between the emojis
- **THEN** it is read as the same 20 emojis
