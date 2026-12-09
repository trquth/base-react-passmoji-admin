# Tasks

## 1. Data

- [x] 1.1 Rewrite `src/api/core/api-base.ts`: remove the refresh logic (`refreshAuthToken`, `retryAfterRefresh`, `refreshing`, `NO_REFRESH_PATHS` with `/auth/login` and `/auth/refresh`); stop logging request and response bodies (method, path, status and `code` only); envelope unwrap (`data`, 204); `ApiErrorResponse` gains `details` (`[{field, issue}]`), `attemptsLeft` and `retryAfterSeconds` (`number | null`); wait time from `error.retryAfterSeconds`, then the `Retry-After` header; `NETWORK` only when no answer came back; code-less or non-JSON answers mapped by status (5xx → `INTERNAL_ERROR` "Something went wrong."); 401 `UNAUTHORIZED` → `onSessionExpired(message)` once (401 `INVALID_CREDENTIALS` is passed to the caller); 403 `ADMIN_ROLE_REQUIRED` → `onRoleRequired()`. Tests for each case
- [x] 1.2 Auth DTOs, mappers (with tests), `IAuthRepository` (`adminSignIn` sends `{email, passcode}`, `signOut`, `appSignIn` sends `{clientId, email, passcode}`), `AuthRepository`; session from `{accessToken, expiresIn}` and `admin` into `auth.store`
- [x] 1.3 `SessionLocalRepository` (sessionStorage, memory fallback, expiry) with tests
- [x] 1.4 `AuthService` (`validatePasscode`, `waitText`, sign-in, sign-out) with tests; `auth.store`; container wiring (`onSessionExpired`, `onRoleRequired`)

## 2. UI

- [x] 2.1 `use-sign-in`, `use-sign-out`, `use-app-sign-in`
- [x] 2.2 `RequireAuth` (with `state.from`), `RedirectIfSignedIn`, session restore in `main.tsx`
- [x] 2.3 Wire the shell's Sign out to `use-sign-out`; signed-out toast on `/login`

## 3. Checks and docs

- [x] 3.1 Against the demo-seeded API: sign in with an admin's email and passcode (from `pnpm db:create-admin`), wrong passcode, IP block after the limit, sign out, 401 after inactivity, 403 for an Admin-role account on `/admin/apps`
- [x] 3.2 Docs: update `docs/ai-rules/architecture.md` "Auth" and the API contract (no refresh, `NETWORK`, `onRoleRequired`, no body logging)
- [x] 3.3 `pnpm compile && pnpm test && pnpm build`
