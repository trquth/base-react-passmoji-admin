# Proposal

## Why

Every `/admin/*` route needs a Bearer token from the admin passcode sign-in, and every call needs one way to read the API's errors. The Passmoji API differs from PicLingo's: no response envelope, no refresh token, and idle sign-out on the server.

## What Changes

- `ApiBase` error mapping for the Passmoji error shape and codes.
- Admin sign-in with the 20-emoji admin passcode, session in sessionStorage, route guards with return-to-page, sign-out, and the "signed out" path on any 401.
- End-user sign-in call (`POST /auth/signin`) for the login page.

## Capabilities

### New Capabilities
- `admin-auth`: Admin passcode sign-in, session storage, route guards, 401 handling, sign-out, and the end-user sign-in call. The page's look is `passcode-login`.

### Modified Capabilities

## Impact

- Adds `api/core/api-base.ts` errors, auth DTOs and mappers (with tests), `IAuthRepository`, `AuthRepository`, `AuthService`, `SessionLocalRepository`, `auth.store`, `use-sign-in`, `use-sign-out`, `use-app-sign-in`, `RequireAuth`, `RedirectIfSignedIn`.
- Uses `POST /auth/admin/signin`, `POST /auth/signout`, `POST /auth/signin`.
- **Blocked on API**: admin email on sign-in and the admin's name (`admin-accounts`); the pause length in an `INVALID_CREDENTIALS` answer.
