# Proposal

## Why

Every `/admin/*` route needs a Bearer token from the admin passcode sign-in, and every call needs one way to read the API's errors. The Passmoji API wraps every success in `{success, data, message, meta?, timestamp}` and every failure in `{success:false, error:{code, message, …}}`. Unlike PicLingo's, there is no refresh token, sign-in takes an email and passcode, and idle sign-out happens on the server.

## What Changes

- `ApiBase` envelope reading and error mapping for the Passmoji error shape and codes (`details`, `attemptsLeft`, `retryAfterSeconds`), a `NETWORK` code for calls that get no answer, and an `onRoleRequired` hook for 403 `ADMIN_ROLE_REQUIRED`.
- Remove PicLingo's refresh-token logic from `ApiBase` (the API has no refresh), and stop logging request bodies (they carry passcodes).
- Admin sign-in with email and the 20-emoji admin passcode, session in sessionStorage, route guards with return-to-page, sign-out, and the "signed out" path on any 401.
- End-user sign-in call (`POST /auth/signin`) for the login page.

## Capabilities

### New Capabilities
- `admin-auth`: Admin passcode sign-in, session storage, route guards, 401 handling, sign-out, and the end-user sign-in call. The page's look is `passcode-login`.

### Modified Capabilities

## Impact

- Adds `api/core/api-base.ts` errors, auth DTOs and mappers (with tests), `IAuthRepository`, `AuthRepository`, `AuthService`, `SessionLocalRepository`, `auth.store`, `use-sign-in`, `use-sign-out`, `use-app-sign-in`, `RequireAuth`, `RedirectIfSignedIn`.
- Uses `POST /auth/admin/signin`, `POST /auth/signout`, `POST /auth/signin`.
- Reads the `Retry-After` header as a fallback for the wait time; the API exposes it through CORS once its pending change `fix-http-contract-cors-headers-12-26` lands.
- **Blocked on API**: the pause length in an `INVALID_CREDENTIALS` answer, and a public app lookup for the sign-in page's chip (see `passcode-login`).
- The Login boards (admin sign-in is board 6) ask for email and passcode, as this spec does.
