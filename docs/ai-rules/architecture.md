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

Features: `auth`, `users`, `apps`, `security`, `settings`, `admins`, `shell`. Folders are added by the change that first needs them (see `openspec/changes/`).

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

Base `VITE_API_URL`, default `/api`. In dev, Vite proxies `/api` to `VITE_API_PROXY` (default `http://localhost:3000`). The API allows cross-origin calls only from the origins in its `CORS_ORIGINS`; production either lists the admin's origin there or serves the admin and `/api` from one origin (reverse proxy, or a Cloudflare Pages Function / route that forwards `/api`). Data lives in Postgres, so it survives API restarts.

**Responses** (the API's `http-contract`, same envelope idea as PicLingo's API):

- **Success** is `{success:true, data, message, meta?, timestamp}`; `ApiBase` returns `data`. A 204 has no body.
- **Failure** is `{success:false, error:{code, message, details?, attemptsLeft?, retryAfterSeconds?}, timestamp}`. `ApiBase.handleError` turns it into `ApiErrorResponse {status, code, message, details, attemptsLeft, retryAfterSeconds}`. Branch on `code`, show `message` (it is plain copy safe to show). `details` is `[{field, issue}]` for validation errors.

| Code | Status | Meaning |
|---|---|---|
| `VALIDATION_ERROR` | 422 / 400 | Body failed validation (also unknown fields: the API rejects them); `details` per field |
| `UNAUTHORIZED` | 401 | No, bad or expired session, signed out after inactivity, or the admin was removed |
| `FORBIDDEN` | 403 | Sign-in to this app is turned off |
| `ADMIN_ROLE_REQUIRED` | 403 | The admin's role may not call this route (an Admin calling Apps, Security, Settings or Admins) |
| `NOT_FOUND` / `ADMIN_NOT_FOUND` | 404 | Unknown route, app, user or IP / unknown admin |
| `UNPROCESSABLE` | 422 / 409 | Business rule (duplicate user or app, no active token, already trusted, passcode no longer sendable) |
| `EMAIL_TAKEN` | 422 | An admin with this email already exists |
| `CANNOT_REMOVE_SELF` | 422 | An Owner tried to remove themselves |
| `INVALID_CREDENTIALS` | 401 | Wrong or expired passcode (sign-in, or the Owner's own passcode when adding or removing an admin); `attemptsLeft` |
| `TOO_MANY_ATTEMPTS` | 429 | IP blocked; `retryAfterSeconds` (null = blocked permanently) |
| `MAIL_FAILED` | 502 | The email could not be sent |
| `SERVICE_UNAVAILABLE` | 503 | The API cannot serve right now |
| `INTERNAL_ERROR` | 500 | "Something went wrong." |

| Area | Endpoints (all under `/api`; `admin` = `Authorization: Bearer <token>`) | Roles |
|---|---|---|
| Auth | `POST /auth/admin/signin` `{email, passcode}` → `{accessToken, expiresIn, admin:{id, name, email, role}}` (public) · `POST /auth/signout` (204) · `POST /auth/signin` `{clientId, email, passcode}` → `{redirectUri, message, user:{id, name?, email?}}` (public, end users) | both |
| Me | `GET /admin/me` → `{id, name, email, role}` | both |
| Users | `GET /admin/users?q&filter=all\|active\|revoked\|none` → `{items, counts}` · `POST /admin/users` `{name, email, appIds, sendToken?, channel?}` → `{user, token?, expiresAt?}` · `POST /admin/users/:id/tokens` `{expiresIn?}` → `{token: string[20], expiresAt, replaced}` · `DELETE /admin/users/:id/tokens/active` → `{message}` · `POST /admin/users/:id/tokens/send` `{channel}` → `{message}` | both |
| Token log | `GET /admin/token-log` → `[{userId, email, channel, sentAt, expiresAt, masked}]` | owner |
| App names | `GET /admin/apps/options` → `[{id, name, letter}]` | both |
| Apps | `GET /admin/apps` → `App[]` · `POST /admin/apps` `{name, platform?, redirectUri, scopes}` → `App & {secret}` · `PATCH /admin/apps/:id` `{enabled}` · `DELETE /admin/apps/:id` (204) · `POST /admin/apps/:id/secret` → `{id, clientId, secret}` | owner |
| Security | `GET /admin/security/ips?filter=all\|blocked\|watch\|trusted` → `{items, counts}` · `POST /admin/security/ips/trust` `{ip, note?}` · `DELETE /admin/security/ips/:ip/trust` (204) · `POST /admin/security/ips/:ip/block` · `DELETE /admin/security/ips/:ip/block` → `{message}` | owner |
| Settings | `GET /admin/settings` → `{tokenLifetime, autoBlock:{attempts, window, block, escalate}, sessionInactivity}` (`sessionInactivity` is the caller's own) · `PUT /admin/settings/tokens` `{lifetime}` · `PUT /admin/settings/auto-block` `{attempts, window, block, escalate}` · `PUT /admin/settings/session` `{inactivity}` · `POST /admin/settings/admin-passcode` `{confirm:true}` → `{passcode, message}` | owner |
| Admins | `GET /admin/admins` → `[{id, name, email, role, lastSignInAt, you}]` · `POST /admin/admins` `{name, email, role, ownerPasscode}` → `{admin, passcode}` · `POST /admin/admins/:id/passcode/send` → `{message}` · `DELETE /admin/admins/:id` `{ownerPasscode}` (204) | owner |

- **One-time codes:** an admin passcode (`POST /admin/admins`, `POST /admin/settings/admin-passcode`) is one 20-emoji **string**; a user token (`POST /admin/users`, `POST /admin/users/:id/tokens`) is an array of 20. The mapper turns both into `string[]`. `POST /admin/admins` returns the admin without `lastSignInAt` and `you`.
- `filter=none` on users includes `expired` users and `counts.none` counts them; IP `counts.blocked` is temporary + permanent. Revoking a token and unblocking an IP answer 200 with a message; the other deletes answer 204. Swagger (`/api/docs-json`) lists requests only, not responses; `openspec/api/swagger.snapshot.json` is checked by a unit test (`pnpm api:snapshot` refreshes it).
- No list is paginated. Users and IPs filter on the server and return `counts` for the filter tabs.
- With `SEED_DEMO=true` the API fills an empty database with the design's demo data: Owner `admin@example.com` and Admin `mai.do@example.com` (passcodes in the API's `.env.example`).
- **Not in the API yet** (specs mark these "Blocked on API"): the pause length in a wrong-passcode answer, a public app lookup for the sign-in page's app chip, and the masked token for Admin-role sessions (`GET /admin/token-log` is owner-only).

## Domain

- **User** — `name`, `email`, allowed `appIds`, token `state` active / none / revoked / expired, `expiresAt`, `soon` (10 minutes or less left).
- **Token** (on the login page: "passcode") — 20 distinct emojis from a fixed set of 30, made by the API. One active token per user; a new one replaces the old one at once. Lifetime 15 min, 1 h or 24 h (Settings). Shown in full once; afterwards only masked (`🚀🍉🔑 •••`).
- **App** — `name`, `platform` (macOS app, Web, iOS, Android; one per app, while the design now lets an admin pick several, so the page sends the first picked and **Blocked on API** covers a `platforms` list), `clientId` (`pm_<slug>_<6hex>`), client secret (`pm_sk_<32hex>`, shown once), `redirectUri` (`https://` or the app's own scheme, never `http://`), `scopes` (profile, email), `enabled`.
- **IP** — `state` watch / temp (blocked for a while) / perm (blocked permanently) / trusted, `fails` of `limit`, `lastAttemptAt`, `apps` tried, `note`, `blockedUntil`. Auto-block after `attempts` fails within `window` minutes, for `block` minutes, doubling each repeat when `escalate` is on. Trusted IPs are never counted.
- **Admin** — `name`, `email`, `role` owner (everything) or admin (Users only), `lastSignInAt`. Signs in with their email and their own admin passcode.
- **Admin passcode** — the 20-emoji code an admin signs in with. Making a new one signs out that admin's other sessions.

Emoji set (fixed order): 🍎 🍌 🍇 🍉 🍒 🍋 🥕 🌽 🍄 🌵 🌻 🌙 ⭐ 🌞 💧 🧊 🔥 🌈 ⚡ 🎈 🎁 🎵 🔔 🔑 ⚓ 🚀 🚲 🐱 🐶 🐢 (`EmojiCodeUtil`, which splits by grapheme and strips spaces and VS16 the way the API does).

## Shell and boot

- `pages/layout/DashboardLayout` wraps every signed-in page: `DashboardSidebar` (navy, 240px; a top bar at 760px and under) + the page. Pages render `WPageHeader` (title, sentence, primary action) as their first child.
- `PassmojiApiRepository` owns the one `ApiBase`; `getAuthToken`, `onSessionExpired` and `onRoleRequired` are assigned by the composition root (`container/app.singleton.ts`).
- The nav and routes follow the signed-in admin's `role` (from `GET /admin/me`): an Admin sees only Users, and Apps, Security and Settings show "You can't open this page".

## Auth

- Admin sign-in is `POST /auth/admin/signin` `{email, passcode}` → a Bearer JWT for 12 hours (`expiresIn` 43200) and the admin's `{id, name, email, role}`, which `auth.store` keeps in memory (reloaded from `GET /admin/me` after a restore).
- A 403 `ADMIN_ROLE_REQUIRED` is not a sign-out: `onRoleRequired` shows the "can't open" state. **There is no refresh token**: a 401 on any admin call runs `onSessionExpired` once (shared by concurrent calls), which clears the session, resets `auth.store`, sends the admin to `/login` and shows "You were signed out after being away. Sign in again." (or the API's message).
- The API signs out after inactivity (`sessionInactivity`); the admin does not run its own idle timer, it reacts to the 401.
- `SessionLocalRepository` stores `{accessToken, expiresAt}` under `passmoji.session` in **sessionStorage only** (closing the tab signs out). Blocked storage falls back to memory. `main.tsx` restores it before the first render and drops it when `expiresAt` has passed.
- Sign-out clears the session on this device at once, then calls `POST /auth/signout`, best effort.
- `RequireAuth` redirects to `/login` with `state.from`; `RedirectIfSignedIn` sends the admin back to `from` (or `/users`).
- End-user sign-in (`/login?app=<clientId>`) never creates an admin session: it calls `POST /auth/signin` and, on success, sends the browser to the returned `redirectUri`.

## Secrets

One-time secrets (user tokens, client secrets, admin passcodes) are returned only by the mutation that made them. They go from the mutation result into the once-only modal's props and are dropped when it closes. They are never put in a store, browser storage, a URL, a log or a toast.

## E2E tests (`e2e/`)

- Playwright runs the **production build** (`vite build --mode e2e` into `dist-e2e/`, served by `vite preview` on port 4180) with `VITE_API_URL=http://api.e2e.test/api`. Nothing listens there: the `api` fixture (`e2e/support/test.ts`) routes that origin on the browser context to a `MockApi` (`e2e/support/mock-api.ts`). The app keeps no mocks.
- `MockApi` starts from `defaultHandlers()` (`e2e/fixtures/defaults.ts`), which answers every endpoint the admin calls in the API's shape (the success envelope, or `failure(status, code, message, extra)`), with data matching the API's demo seed (`e2e/fixtures/data.ts`, typed with the app's DTOs).
- **No unmocked request**: a request with no handler gets 501 and fails the test.
- Tests start signed in: `seedSession` writes `passmoji.session` before the app loads, and `GET /admin/me` answers the Owner. `test.use({ sessionKind: "admin" })` signs in as the Admin role; `"none"` starts signed out.
- Projects: `desktop` (1280 × 800) and `phone` (390 × 844, touch) run `e2e/specs/`; `smoke` runs `e2e/smoke/` read-only against a demo-seeded API (`E2E_SMOKE=1`, `E2E_API_URL`, `E2E_ADMIN_EMAIL`, `E2E_ADMIN_PASSCODE`).
- `@screens` tests run only with `E2E_SCREENS=1` inside Docker (`scripts/e2e-docker.sh`). Emoji grids and secrets are masked in baselines.
- `expectNoSeriousA11yIssues` (`e2e/support/axe.ts`) runs axe with the WCAG 2.1 A/AA rules and fails on serious or critical violations.

## Spec-driven review

Between apply and archive, `/openspec-review-change` (`.agents/skills/openspec-review-change/`, linked from `.claude/skills/`) reviews a change's code against its spec and these rules. It runs the gates, builds a requirement-coverage table, and writes `openspec/changes/<change>/review.md` (shape in the skill's `template.md`): verdict, gates, findings (High/Medium/Low, each with a place and proof), coverage, unticked tasks, drift and **Blocked on API** items. It never edits code; later rounds are appended to the same file. A change is archived only after a Pass verdict. The gate is prompt-level: `openspec/config.yaml` (`operations.archive.guidance`) tells the archive step to check it.
