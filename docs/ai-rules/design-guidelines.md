# DESIGN GUIDELINES

Source of truth: the "Passmoji" design canvas (https://claude.ai/artifact/NWaod7h5nFVGVDirc77TT8), pages Login, Users, Apps, Security, Settings, Color, Fonts, Icons and Loading & Modals. Each page has one interactive board ("Play to try the whole flow") and numbered boards for its states. Read the board before building or changing a screen and match copy, sizes and colours. Do not build the Archive page or the Login "layout options" A, B and C: the main Login board is the one in use.

Where a board hard-codes a number the API or Settings own ("paused for 15 minutes", "expires after 1 hour", "after 5 failed attempts", "3 attempts"), the screen shows the real value in the board's wording.

## Principles

- A calm, trustworthy console: navy accent on a cool grey page, white cards, one sans and one mono.
- Plain, short, sentence-case copy. "Token" for a user's code in the admin, "passcode" on the sign-in page and for admins.
- Every list has loading, empty and no-results states. Every action that calls the API shows the shared loading modal while it runs; small waits use a button spinner.
- Destructive or hard-to-undo actions confirm first in a `role="alertdialog"` modal that says exactly what will happen, with the action button in red (navy when it isn't destructive, such as "Make new secret").
- One-time secrets are shown once in a modal with Copy and a primary "I saved it" (or "Send by email"), and never again. Token and client-secret modals have an X; admin-passcode modals have none.

## Color Tokens

`ColorSchema` in `src/constants/app-colors.ts` is the only palette ("Navy Vault"). After editing it run `pnpm sync-colors` — it regenerates the `--color-w-*` variables in `src/styles/app.css`.

| Role | Token | Hex |
|---|---|---|
| Accent: primary buttons, links, focus ring, active filter text | `ACCENT` | `#1E3A5F` |
| Sidebar and login panel background | `ACCENT_DEEP` | `#142840` |
| Chips, avatars, info banner | `ACCENT_SOFT` | `#E6EDF5` |
| Sidebar avatar | `ACCENT_AVATAR` | `#2B4C76` |
| Page background, Client ID box | `GROUND` | `#F4F6F9` |
| Cards, modals, inputs | `SURFACE` | `#FFFFFF` |
| Table head | `TABLE_HEAD` | `#F7F8FA` |
| Text / toast background | `INK` | `#12151C` |
| Secondary text (table heads, labels) | `INK_SOFT` | `#474D59` |
| Muted text, hints | `MUTED` | `#5B6270` |
| Card and row borders / input borders / secondary button border | `BORDER` / `BORDER_INPUT` / `BORDER_BUTTON` | `#E3E6EB` / `#C9CED6` / `#D3D7DE` |
| Neutral chip, "No token" and "Sign-in off" badges | `NEUTRAL` | `#EEF0F3` |
| Disabled app tile / switch off track | `DISABLED_TILE` / `SWITCH_OFF` | `#8A919E` / `#B8BEC8` |
| Sidebar link text / sidebar small text | `SIDEBAR_TEXT` / `SIDEBAR_MUTED` | `#C9D4E3` / `#AFC0D6` |
| Success (active, verified, trusted) | `SUCCESS` on `SUCCESS_SOFT` | `#116B3D` on `#E6F4EC` |
| Warning (expiring, watching, error alerts in Add user, Add app and Trust an IP) | `WARNING` on `WARNING_SOFT` | `#A15C07` on `#FDF3E2` |
| Danger (revoke, block, remove; error alerts in the admin-account modals and on sign-in) | `DANGER` on `DANGER_SOFT`; outline border `DANGER_LINE` | `#B42318` on `#FDECEA`; `#F1C4BF` |
| Toast check icon | `TOAST_CHECK` | `#7FD3A6` |
| Illustration accents | `ILLUSTRATION` / `ILLUSTRATION_SOFT` | `#8FB0D6` / `#DCE5F0` |
| Skeleton base / shimmer highlight | `SKELETON` / `SKELETON_HIGHLIGHT` | `#E6E9EE` / `#F3F5F8` |
| Modal scrim | `SCRIM` | `rgba(18,21,28,0.55)` |

White text on `ACCENT` is 11.5:1. Text pairs above must stay at 4.5:1 or more; `src/constants/__tests__/app-colors.test.ts` enforces it. Use `AppColors`, `AppTextColors`, the style classes in `app-styles.ts` or `var(--color-w-*)` — never raw Tailwind palette colours or hex in components.

## Typography

**IBM Plex Sans** (`font-sans-app`, 400/500/600/700) and **IBM Plex Mono** (`font-mono-app`, 400/500), self-hosted in `public/fonts` with Latin, Latin Extended and Vietnamese (`src/styles/fonts.css`). Fallbacks `system-ui, sans-serif` and `ui-monospace, Menlo, monospace`.

| Role | Size / weight |
|---|---|
| Page title (h1), login title | 28 / 700 |
| Login hero | 40 / 700 |
| Section title (h2) | 17 / 600 |
| Modal title (h3) | 18 / 700 |
| Body | 15 / 400, line-height 1.5 |
| Table text | 14 |
| Small, hints | 13 / 500 |
| Badges | 12 / 600 |
| Mono (client IDs, secrets, IPs, redirect addresses, version) | 13 / 400 |
| Passcode input | 18 |
| Emoji tiles | 22 |

Figures use `tabular-nums`. Roles are in `AppTypography` (`app-fonts.ts`).

## Shape and spacing

- Radii: cards 14, modals 16, loading modal 18, buttons and inputs 10 (login inputs and Sign in 12), callouts 10, badges and pills 999, emoji tiles 9, segmented filter 12 outside / 9 inside, app tile 12.
- Shadows: modal `0 20px 40px rgba(18,21,28,0.25)`, toast `0 10px 30px rgba(18,21,28,0.3)`, active filter pill `0 1px 3px rgba(18,21,28,0.14)`.
- Main content max-width 1160 (Settings 880), padding 32 / 32 / 48, gap 20. Card padding 20. Modal padding 24, gap 16.
- Touch targets at least 44px (inline table buttons 40, toast dismiss 32).
- Focus: `2px solid ACCENT`, offset 2; white in the sidebar.
- Motion stops under `prefers-reduced-motion`.

## Icons

Feather-style strokes from `lucide-react`, 24 viewBox, stroke 2, drawn at 16–20px, named in `AppIcons` (`app-icons.ts`). Never use an emoji as an icon.

| Use | lucide |
|---|---|
| Nav: Users, Apps, Security, Settings, Sign out | `Users`, `LayoutGrid`, `ShieldCheck`, `Settings`, `LogOut` |
| Search, Add, Generate token, New secret, Copy, Send, Email | `Search`, `Plus`, `KeyRound`, `RefreshCw`, `Copy`, `Send`, `Mail` |
| Revoke, Remove app, Close, Redirect address | `Ban`, `Trash2`, `X`, `Link` |
| Alerts: confirm, form error, expiring soon | `TriangleAlert`, `CircleAlert`, `ClockAlert` |
| Show / hide passcode | `Eye`, `EyeOff` |

## Brand art

- **App icon** "pattern 7": a 3 × 3 unlock pattern drawn 1-2-3-6-9, white strokes and dots on `ACCENT`, radius 14 on a 64 grid, a ring (r 7.5) on the start dot, active dots r 4.2, inactive dots r 2.6 at 40%. `public/brand/app-icon.svg` and the favicon.
- **Logo** (sidebar, login panel): the same pattern inverted, white tile with navy strokes, no start ring, beside "Passmoji **Admin**" (sidebar) or "Passmoji" (login).
- **Brand loader**: the "7" draws itself (`pm-draw`, 2.2 s, dots 0.3 s apart), 72px alone and 64px in the loading modal. Static under reduced motion.
- **Loading primitives** (`feat-design-system`): `WSpinner` (24 / 16px, track `ACCENT_SOFT`, arc `ACCENT`, 0.8 s), `WProgress` (4px moving bar, or 8px filled bar with `aria-valuenow`), `WSkeleton` (1.4 s shimmer, shaped like the real layout).
- **Spot illustrations** (160 × 120): in use are sent, expired, failed, noresults and connected; welcome, nousers, signedout and newdevice are "Planned" on the Icons board and are added by the change that first shows them. Also 56px confirm minis and the login hourglass and shield. SVG components in `components/brand/SpotIllustrations.tsx`; copy them from the Icons board, don't redraw.
- The Icons board's "In use / Planned" flags are not authoritative (the sidebar icons and Eye / Eye-off are drawn by screens but not flagged); `AppIcons` names every icon a screen board draws.

## Shell

240px sticky sidebar, full height, `ACCENT_DEEP`, padding 20 / 14: logo 36px + "Passmoji **Admin**"; `<nav aria-label="Admin sections">` with Users, Apps, Security, Settings (an Admin-role account sees only Users) (44px links, radius 10, 18px icon; current link `aria-current="page"`, `rgba(255,255,255,0.14)` fill, white 600; hover `rgba(255,255,255,0.08)`); a footer above a `rgba(255,255,255,0.14)` rule with the 32px avatar, admin name, a 44px icon-only Sign out button and "Passmoji v{version}" in mono 12. No top bar on desktop. At 760px and under the sidebar becomes a static top bar: nav in a wrapping row, footer to the right, name and version hidden; tables scroll sideways (Users min-width 900, Security 980, Admins 620).

Page top: h1 + one sentence on the left, the primary action on the right.

## Common Components

`WButton` (primary, dark, secondary, danger, danger-outline, ghost; `pending` swaps the label for an -ing verb and a spinner, keeps the width and blocks double clicks), `WIconButton`, `WField` / `WInput` / `WSelect` / `WCheckbox` / `WRadioCard` / `WChoiceGroup` (toggle buttons with `aria-pressed`), `WSwitch`, `WSearch`, `WSegmented` (filter with counts), `WBadge` (success, warning, danger, danger-solid, neutral, accent, accent-solid), `WLetterChip` (app letter with a tooltip), `WAvatar`, `WEmojiGrid` (20 tiles, 10 × 2), `WMaskedCode`, `WCopyField`, `WTable`, `WCard` (with a save footer), `WPageHeader`, `WInfoBanner`, `WFormAlert`, `WSpinner`, `WProgress`, `WSkeleton`, `WModal`, `WConfirmModal`, `WOnceSecretModal`, `WLoadingModal`, `WOutcomeModal`, `WEmptyState`, `showToast`.

## Screens

Each screen spec (`openspec/changes/*/specs/*/spec.md`) holds the exact copy and values. In short:

- **Login** (`passcode-login`): 5fr / 7fr split; navy panel with a 9% dot pattern, logo and hero ("One passcode for every app you use."); white side with the app chip, "Sign in", email, passcode with show/hide, a 48px Sign in. One column at 860px and under (panel shows the logo only).
- **Users** (`user-tokens`): search + "Filter by token" (All, Active token, No token, Revoked) with counts; table User, Apps, Token, Expires, Status, Actions.
- **Apps** (`client-apps`): "Supported apps", summary line, a grid of app cards (`auto-fill, minmax(340px, 1fr)`).
- **Security** (`ip-blocking`): auto-block banner with "Edit rules", search + "Filter by status", table IP address, Failed, Last attempt, Apps tried, Status, Actions.
- **Settings** (`admin-settings`, `admin-accounts`): cards Tokens, Auto-block rules, Admin account, Admins, each saving on its own.

## Apps platforms (design update 12-09)

The Add app modal picks **one or more** platforms with toggle buttons (40px, `aria-pressed`, check icon when on): "All platforms", a 1px divider, then macOS app, Web, iOS, Android (Web on by default). A card shows "All platforms" or the picked ones joined with " · ". The API stores a single `platform`, so the first picked is sent (**Blocked on API**). Emoji groups are named "Token, 20 emojis" or "Passcode, 20 emojis". The Components board still uses old "access code" wording; the Users and Apps boards win.
