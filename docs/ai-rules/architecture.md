# ARCHITECTURE

## Stack

| Concern | Choice |
|---|---|
| Build | Vite 7, `@vitejs/plugin-react`, `vite-plugin-svgr` |
| UI | React 19, Tailwind v4 (`@tailwindcss/vite`), shadcn new-york primitives on `radix-ui`, `lucide-react` icons |
| Routing | `react-router` 7, `createBrowserRouter` |
| State | `zustand` 5 (only the signed-in admin and the shell) |
| HTTP | `axios` through `ApiBase` |
| Toasts | `sonner` with a custom dark toast (`showToast`) |
| Tests | Vitest (node environment) for units; Playwright (Chromium) for the browser suite in `e2e/` |

Same stack, versions, scripts and layout as `../base-react-piclingo-admin`. pnpm 12, Node from `.nvmrc`, exact versions in `package.json`.

## Project Structure

```
src/
├── app/            main.tsx (mounts), App.tsx (error boundary + router)
├── api/            core/api-base.ts · dtos/{requests,responses} · mappers/*.mapper.ts (+ __tests__)
├── components/
│   ├── brand/      PassmojiLogo, AppIcon ("pattern 7"), BrandLoader, SpotIllustrations
│   └── common/     W* wrappers, one folder each + index.ts barrel; shadcn/ holds raw primitives
├── constants/      app-colors, app-styles, app-fonts, app-icons, app-enums, app-constants, page-constants
├── container/      app.singleton.ts — the only place repositories and services are constructed
├── hooks/          <feature>/use-*.ts — the only layer components talk to for data
├── models/         <feature>/*.model.ts — app-side types (camelCase)
├── pages/          layout/ + one folder per page: login, users, apps, security, settings
├── repositories/   types/ (I*Repository) · api/ (HTTP) · local-storage/
├── services/       <feature>/*.service.ts — business rules and validation (+ __tests__)
├── stores/         auth/auth.store.ts, shell/shell.store.ts
├── styles/         globals.css (Tailwind + shadcn tokens), app.css (fonts, @theme, generated colors), fonts.css
└── utils/          *.util.ts (+ __tests__)
```

Features: `auth`, `users`, `apps`, `security`, `settings`, `admins` (blocked on API), `shell`. Folders are added by the change that first needs them (see `openspec/changes/`).

## Layers and Dependency Rules

```
pages / components  →  hooks  →  services  →  repositories (I*Repository)  →  ApiBase | storage
                          ↘ stores
```

- Components (`pages/`, `components/`) never import services, repositories or the container, not even for a type or a `static` helper. They call hooks, and may also import `models/`, `constants/` and `utils/`. `src/app/__tests__/layers.test.ts` fails on any such import.
- Types and constants shared by services and views live in `models/` (`UserFilter`, `IpState`, `AppPlatform`, `TokenLifetime`…), never in a service file.
- Hooks import service instances from `~/container/app.singleton`.
- Services depend on repository **interfaces** and hold business rules. Pure rules are `static` so hooks and tests can use them; a view reaches them through a hook.
- Repositories do I/O only and return models (HTTP repos map DTOs with `api/mappers`).
- Stores never import services. `common/` components never import from `pages/`.
- There are no mock repositories. A new backend call = method on the `I*Repository` contract + its HTTP implementation + DTO + mapper (+ mapper test).

## API (`../base-nestjs-passmoji-api`)

Base `VITE_API_URL`, default `/api`. In dev, Vite proxies `/api` to `VITE_API_PROXY` (default `http://localhost:3000`). **The API enables no CORS**, so production serves the admin and `/api` from one origin (reverse proxy, or a Cloudflare Pages Function / route that forwards `/api`).

**Responses differ from PicLingo's API:**

- **Success has no envelope**: the body is the data itself (an object, an array, or nothing for 204). `ApiBase` returns `response.data` as is.
- **Failure** is `{success:false, error:{code, message, attemptsLeft?, retryAfterSeconds?}, timestamp}`. `ApiBase.handleError` turns it into `ApiErrorResponse {status, code, message, attemptsLeft, retryAfterSeconds}`. Branch on `code`, show `message` (it is plain copy safe to show).

| Code | Status | Meaning |
|---|---|---|
| `VALIDATION_ERROR` | 422 | Body failed validation (also unknown fields: the API rejects them) |
| `UNAUTHORIZED` | 401 | No, bad or expired session, or signed out after inactivity |
| `FORBIDDEN` | 403 | Sign-in to this app is turned off |
| `NOT_FOUND` | 404 | Unknown app, user or IP |
| `UNPROCESSABLE` | 422 / 409 | Business rule (duplicate name or email, no active token, already trusted) |
| `INVALID_CREDENTIALS` | 401 | Wrong or expired passcode; `attemptsLeft` |
| `TOO_MANY_ATTEMPTS` | 429 | IP blocked; `retryAfterSeconds` (null = blocked permanently) |
| `INTERNAL_ERROR` | 500 | "Something went wrong." |

| Area | Endpoints (all under `/api`; `admin` = `Authorization: Bearer <token>`) |
|---|---|
| Auth | `POST /auth/admin/signin` `{passcode}` → `{accessToken, expiresIn}` (public) · `POST /auth/signout` (admin, 204) · `POST /auth/signin` `{clientId, passcode}` → `{redirectUri, message, user:{id, name?, email?}}` (public, end users) |
| Apps | `GET /admin/apps` → `App[]` · `POST /admin/apps` `{name, platform?, redirectUri, scopes}` → `App & {secret}` · `PATCH /admin/apps/:id` `{enabled}` · `DELETE /admin/apps/:id` (204) · `POST /admin/apps/:id/secret` → `{id, clientId, secret}` |
| Users | `GET /admin/users?q&filter=all\|active\|revoked\|none` → `{items, counts}` · `POST /admin/users` `{name, email, appIds, sendToken?, channel?}` → `{user, token?, expiresAt?}` · `POST /admin/users/:id/tokens` `{expiresIn?}` → `{token: string[20], expiresAt, replaced}` · `DELETE /admin/users/:id/tokens/active` → `{message}` · `POST /admin/users/:id/tokens/send` `{channel}` → `{message}` · `GET /admin/token-log` → `[{userId, email, channel, sentAt, expiresAt, masked}]` |
| Security | `GET /admin/security/ips?filter=all\|blocked\|watch\|trusted` → `{items, counts}` · `POST /admin/security/ips/trust` `{ip, note?}` · `DELETE /admin/security/ips/:ip/trust` (204) · `POST /admin/security/ips/:ip/block` · `DELETE /admin/security/ips/:ip/block` → `{message}` |
| Settings | `GET /admin/settings` → `{tokenLifetime, autoBlock:{attempts, window, block, escalate}, sessionInactivity}` · `PUT /admin/settings/tokens` `{lifetime}` · `PUT /admin/settings/auto-block` `{attempts, window, block, escalate}` · `PUT /admin/settings/session` `{inactivity}` · `POST /admin/settings/admin-passcode` `{confirm:true}` → `{passcode, message}` |

- No list is paginated. Users and IPs filter on the server and return `counts` for the filter tabs.
- Data lives in memory on the API: a restart drops all data and every session.
- **Not in the API yet** (specs mark these "Blocked on API"): multiple admins with Owner/Admin roles and their own passcodes (`admin-accounts`), email on sign-in, the admin's name (`GET /auth/me`), and the pause length in a wrong-passcode answer.

## Domain

- **User** — `name`, `email`, allowed `appIds`, token `state` active / none / revoked / expired, `expiresAt`, `soon` (10 minutes or less left).
- **Token** (on the login page: "passcode") — 20 distinct emojis from a fixed set of 30, made by the API. One active token per user; a new one replaces the old one at once. Lifetime 15 min, 1 h or 24 h (Settings). Shown in full once; afterwards only masked (`🚀🍉🔑 •••`).
- **App** — `name`, `platform` (macOS app, Web, iOS, Android), `clientId` (`pm_<slug>_<6hex>`), client secret (`pm_sk_<32hex>`, shown once), `redirectUri` (`https://` or the app's own scheme, never `http://`), `scopes` (profile, email), `enabled`.
- **IP** — `state` watch / temp (blocked for a while) / perm (blocked permanently) / trusted, `fails` of `limit`, `lastAttemptAt`, `apps` tried, `note`, `blockedUntil`. Auto-block after `attempts` fails within `window` minutes, for `block` minutes, doubling each repeat when `escalate` is on. Trusted IPs are never counted.
- **Admin passcode** — the 20-emoji code that signs in to this admin. Making a new one signs out every other session.

Emoji set (fixed order): 🍎 🍌 🍇 🍉 🍒 🍋 🥕 🌽 🍄 🌵 🌻 🌙 ⭐ 🌞 💧 🧊 🔥 🌈 ⚡ 🎈 🎁 🎵 🔔 🔑 ⚓ 🚀 🚲 🐱 🐶 🐢 (`EmojiCodeUtil`, which splits by grapheme and strips spaces and VS16 the way the API does).

## Shell and boot

- `pages/layout/DashboardLayout` wraps every signed-in page: `DashboardSidebar` (navy, 240px; a top bar at 760px and under) + the page. Pages render `WPageHeader` (title, sentence, primary action) as their first child.
- `PassmojiApiRepository` owns the one `ApiBase`; `getAuthToken` and `onSessionExpired` are assigned by the composition root (`container/app.singleton.ts`).

## Auth

- Admin sign-in is `POST /auth/admin/signin` `{passcode}` → a Bearer JWT for 12 hours. **There is no refresh token**: a 401 on any admin call runs `onSessionExpired` once (shared by concurrent calls), which clears the session, resets `auth.store`, sends the admin to `/login` and shows "You were signed out after being away. Sign in again." (or the API's message).
- The API signs out after inactivity (`sessionInactivity`); the admin does not run its own idle timer, it reacts to the 401.
- `SessionLocalRepository` stores `{token, expiresAt}` under `passmoji.session` in **sessionStorage only** (closing the tab signs out). Blocked storage falls back to memory. `main.tsx` restores it before the first render and drops it when `expiresAt` has passed.
- Sign-out clears the session on this device at once, then calls `POST /auth/signout`, best effort.
- `RequireAuth` redirects to `/login` with `state.from`; `RedirectIfSignedIn` sends the admin back to `from` (or `/users`).
- End-user sign-in (`/login?app=<clientId>`) never creates an admin session: it calls `POST /auth/signin` and, on success, sends the browser to the returned `redirectUri`.

## Secrets

One-time secrets (user tokens, client secrets, admin passcodes) are returned only by the mutation that made them. They go from the mutation result into the once-only modal's props and are dropped when it closes. They are never put in a store, browser storage, a URL, a log or a toast.

## E2E tests (`e2e/`)

- Playwright runs the **production build** (`vite build --mode e2e` into `dist-e2e/`, served by `vite preview` on port 4180) with `VITE_API_URL=http://api.e2e.test/api`. Nothing listens there: the `api` fixture (`e2e/support/test.ts`) routes that origin on the browser context to a `MockApi` (`e2e/support/mock-api.ts`). The app keeps no mocks.
- `MockApi` starts from `defaultHandlers()` (`e2e/fixtures/defaults.ts`), which answers every endpoint the admin calls in the API's shape (raw body, or `failure(status, code, message, extra)`), with data matching the API's demo seed (`e2e/fixtures/data.ts`, typed with the app's DTOs).
- **No unmocked request**: a request with no handler gets 501 and fails the test.
- Tests start signed in: `seedSession` writes `passmoji.session` before the app loads. `test.use({ sessionKind: "none" })` starts signed out.
- Projects: `desktop` (1280 × 800) and `phone` (390 × 844, touch) run `e2e/specs/`; `smoke` runs `e2e/smoke/` read-only against a demo-seeded API (`E2E_SMOKE=1`, `E2E_API_URL`, `E2E_ADMIN_PASSCODE`).
- `@screens` tests run only with `E2E_SCREENS=1` inside Docker (`scripts/e2e-docker.sh`). Emoji grids and secrets are masked in baselines.
- `expectNoSeriousA11yIssues` (`e2e/support/axe.ts`) runs axe with the WCAG 2.1 A/AA rules and fails on serious or critical violations.
