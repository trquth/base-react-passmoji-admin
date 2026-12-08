# Tasks

## 1. Data

- [ ] 1.1 `ApiBase` error mapping (`ApiErrorResponse`, `NETWORK`), 401 → `onSessionExpired` once, with tests
- [ ] 1.2 Auth DTOs, mappers (with tests), `IAuthRepository` (`adminSignIn`, `signOut`, `appSignIn`), `AuthRepository`
- [ ] 1.3 `SessionLocalRepository` (sessionStorage, memory fallback, expiry) with tests
- [ ] 1.4 `AuthService` (`validatePasscode`, `waitText`, sign-in, sign-out) with tests; `auth.store`; container wiring

## 2. UI

- [ ] 2.1 `use-sign-in`, `use-sign-out`, `use-app-sign-in`
- [ ] 2.2 `RequireAuth` (with `state.from`), `RedirectIfSignedIn`, session restore in `main.tsx`
- [ ] 2.3 Wire the shell's Sign out to `use-sign-out`; signed-out toast on `/login`

## 3. Checks

- [ ] 3.1 Against the demo-seeded API: sign in with the demo admin passcode, wrong passcode, IP block after the limit, sign out, 401 after inactivity
- [ ] 3.2 Update `architecture.md` "Auth" if anything differs
