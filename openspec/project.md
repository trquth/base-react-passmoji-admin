# Project Context

## Purpose
Passmoji Admin is the web console for **Passmoji**, a passwordless sign-in service. An admin creates users, gives each a **token** made of 20 emojis, and manages which apps (Dicto., Lexigram990, PicLingo) accept Passmoji sign-in. One token signs a user in to every app they are allowed to use. The console also watches failed sign-ins by IP address and blocks abusers.

Design source: the "Passmoji" design canvas (pages: Login, Users, Apps, Security, Settings, Color, Fonts, Icons, Loading & Modals). Where this spec and the canvas disagree, the canvas wins for look and copy, this spec wins for behavior.

## Tech Stack
- React 18, TypeScript (strict), Vite
- React Router 6 (routes: `/login`, `/users`, `/apps`, `/security`, `/settings`)
- TanStack Query for server state; React state/context for UI state only
- Plain CSS with CSS variables (`src/styles/tokens.css`); no CSS-in-JS, no UI kit
- Fonts: IBM Plex Sans (UI), IBM Plex Mono (secrets, IDs, IPs)
- Tests: Vitest + Testing Library (unit/component), Playwright (end-to-end)
- Lint/format: ESLint, Prettier

## Project Structure
```
src/
  app/            router, providers, AppShell, route guards
  features/
    auth/         login page, admin session, idle timeout
    users/        list, filters, add/generate/revoke modals
    apps/         list, add, secret, toggle, rotate, remove
    security/     IP table, rules summary, trust/block modals
    settings/     tokens, auto-block, admin account sections
  components/
    ui/           Button, Input, Badge, Chip, Switch, SegmentedControl, Table
    layout/       Sidebar, TopBar, PageHeader
    feedback/     Modal, ConfirmModal, LoadingModal, Toast, EmptyState
    emoji/        EmojiToken (20-slot grid), MaskedToken
  lib/
    emoji-token/  pool, generator, mask
    api/          typed client, query keys
  styles/         tokens.css, base.css
  test/           setup, fixtures
openspec/         this folder
```
Each feature folder owns its components, hooks (`useX`), API calls and tests. Features never import from each other; shared code goes to `components/` or `lib/`.

## Conventions
- Spec format: `### Requirement:` with SHALL/MUST wording, each with at least one `#### Scenario:` using WHEN/THEN.
- Components: function components, named exports, props typed as `<Name>Props`.
- All interactive elements are real `<button>`, `<a>`, `<input>` + `<label>`; no click handlers on `div`/`span`.
- Minimum touch target 44px; text contrast at least 4.5:1.
- Copy is plain, short, sentence case; no jargon ("token", "passcode", "secret" as defined below).
- Destructive actions always use a confirm modal; one-time secrets are shown once with a Copy button and an "I saved it" button.
- Commits: conventional commits.

## Domain Glossary
- **User**: a person who signs in to apps. Has name, email, allowed apps.
- **Token** (user-facing: "passcode" on the login page): 20 distinct emojis chosen at random from a fixed set of 30, entered/pasted as one string. Stops working after its lifetime (15 min, 1 h or 24 h). One active token per user; a new one replaces the old one.
- **App**: a client that lets people sign in with Passmoji. Has client ID, client secret, platform, redirect address, scopes, on/off switch.
- **Admin passcode**: the emoji token used to sign in to this console.
- **Watched / Blocked / Trusted IP**: states of an IP address in the Security list.

## Emoji Set (30, fixed order)
🍎 🍌 🍇 🍉 🍒 🍋 🥕 🌽 🍄 🌵 🌻 🌙 ⭐ 🌞 💧 🧊 🔥 🌈 ⚡ 🎈 🎁 🎵 🔔 🔑 ⚓ 🚀 🚲 🐱 🐶 🐢

## Important Constraints
- Token and secret generation MUST use `crypto.getRandomValues` (Fisher-Yates), never `Math.random`.
- Full tokens, secrets and admin passcodes are never stored in the browser and never shown again after the one-time view; lists show only the first 3 emojis followed by "•••".
- Redirect addresses must be `https://` or an app custom scheme (e.g. `dicto://`); plain `http://` is rejected.
- The prototype in the canvas uses mock data and timers; the real app talks to a backend API (see "Architecture Decisions" below).

## Architecture Decisions
### Data and state
- Server state: TanStack Query. Query keys in `src/lib/api/keys.ts`: `['users', filters]`, `['apps']`, `['ips', filters]`, `['settings']`.
- Mutations drive the LoadingModal through one hook `useBusy(title)` that opens the modal while the mutation is pending.
- UI state (open modal, form fields, toast) stays local to the feature; a `ToastProvider` is global.
- One-time secrets live only in the mutation result, passed to `SecretModal` and dropped on close. They are never put in the query cache (`gcTime: 0`, `meta.sensitive`) or storage.

### API contract (sketch)
| Method + path | Purpose |
|---|---|
| `POST /admin/session` `{passcode}` | admin sign-in, sets httpOnly cookie |
| `DELETE /admin/session` | sign out |
| `GET /users?q&filter` / `POST /users` | list / create (`{name,email,apps,generateToken}`) |
| `POST /users/:id/token` | issue or replace token → `{token, expiresAt, replaced}` |
| `DELETE /users/:id/token` | revoke |
| `GET/POST /apps`, `PATCH /apps/:id` `{enabled}`, `DELETE /apps/:id` | apps |
| `POST /apps/:id/secret` | rotate → `{secret}` |
| `GET /ips?q&filter`, `POST /ips/trusted`, `DELETE /ips/:ip`, `POST /ips/:ip/block`, `POST /ips/:ip/unblock` | security |
| `GET/PUT /settings/{tokens,autoblock,admin}` | settings, saved per section |
| `POST /admin/passcode` | regenerate admin passcode → `{passcode}` |
| `POST /auth/verify` `{appId,passcode}` | end-user passcode check (used by login page) |

Errors return `{code, message}`; `message` is plain copy safe to show.
Decision: tokens are generated **server-side** in production. The client `lib/emoji-token` generator exists for the mock adapter and tests and MUST use `crypto.getRandomValues`.

### Styling
Single `tokens.css` plus `base.css`; component CSS modules (`*.module.css`) using only variables. Layout via flex/grid, no fixed widths except sidebar 240px and modal max widths.

### Accessibility
Native elements, `aria-pressed` for choice chips, `role="dialog"` modals with focus trap, `role="alert"` for errors, visible focus ring, reduced-motion support (see `design-system`).

## Open Questions
- Backend choice and auth cookie domain.
- Admin passcode recovery flow ("How to recover the admin passcode" link target).
- Final login layout (canvas options A split panel, B light, C navy with pattern). This spec assumes the split panel; confirm.
