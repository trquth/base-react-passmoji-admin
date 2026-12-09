# Tasks

## 1. Data

- [ ] 1.1 `ApiBase` envelope unwrap (`data`, 204), error mapping (`ApiErrorResponse` with `details`, `NETWORK`), 401 → `onSessionExpired` once, 403 `ADMIN_ROLE_REQUIRED` → `onRoleRequired`, with tests
- [ ] 1.2 Auth DTOs, mappers (with tests), `IAuthRepository` (`adminSignIn`, `signOut`, `appSignIn`), `AuthRepository`
- [ ] 1.3 `SessionLocalRepository` (sessionStorage, memory fallback, expiry) with tests
- [ ] 1.4 `AuthService` (`validatePasscode`, `waitText`, sign-in, sign-out) with tests; `auth.store`; container wiring

## 2. UI

- [ ] 2.1 `use-sign-in`, `use-sign-out`, `use-app-sign-in`
- [ ] 2.2 `RequireAuth` (with `state.from`), `RedirectIfSignedIn`, session restore in `main.tsx`
- [ ] 2.3 Wire the shell's Sign out to `use-sign-out`; signed-out toast on `/login`

## 3. Checks

- [ ] 3.1 Against the demo-seeded API: sign in with an admin's email and passcode (from `pnpm db:create-admin`), wrong passcode, IP block after the limit, sign out, 401 after inactivity
- [ ] 3.2 Update `architecture.md` "Auth" if anything differs

## 4. Design sync (12-08)

- [ ] 4.1 Send `{email, passcode}` to `/auth/admin/signin` and `{clientId, email, passcode}` to `/auth/signin`
- [ ] 4.2 Session from `{accessToken, expiresIn}`; `admin` into `auth.store`
