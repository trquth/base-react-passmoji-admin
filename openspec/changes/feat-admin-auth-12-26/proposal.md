# Proposal

## Why

Every `/admin/*` route needs a Bearer token from the admin passcode sign-in, and every call needs one way to read the API's errors. Like PicLingo's, the Passmoji API wraps answers in `{success, data}`; unlike it, there is no refresh token, sign-in takes an email and passcode, and idle sign-out happens on the server.

## What Changes

- `ApiBase` envelope reading and error mapping for the Passmoji error shape and codes.
- Admin sign-in with email and the 20-emoji admin passcode, session in sessionStorage, route guards with return-to-page, sign-out, and the "signed out" path on any 401.
- End-user sign-in call (`POST /auth/signin`) for the login page.

## Capabilities

### New Capabilities
- `admin-auth`: Admin passcode sign-in, session storage, route guards, 401 handling, sign-out, and the end-user sign-in call. The page's look is `passcode-login`.

### Modified Capabilities

## Impact

- Adds `api/core/api-base.ts` errors, auth DTOs and mappers (with tests), `IAuthRepository`, `AuthRepository`, `AuthService`, `SessionLocalRepository`, `auth.store`, `use-sign-in`, `use-sign-out`, `use-app-sign-in`, `RequireAuth`, `RedirectIfSignedIn`.
- Uses `POST /auth/admin/signin`, `POST /auth/signout`, `POST /auth/signin`.
- **Blocked on API**: the pause length in an `INVALID_CREDENTIALS` answer.

## Design sync (12-08)

Login board 6 (admin sign-in) asks for email and passcode, as this spec now does. API sync: the API wraps every success in `{success, data, message, meta?, timestamp}`, takes `{email, passcode}` for admin sign-in and returns `{accessToken, expiresIn, admin}`, takes `{clientId, email, passcode}` for end-user sign-in, and adds the codes `ADMIN_ROLE_REQUIRED`, `ADMIN_NOT_FOUND`, `EMAIL_TAKEN`, `CANNOT_REMOVE_SELF`, `MAIL_FAILED` and `SERVICE_UNAVAILABLE`. Only the pause length stays **Blocked on API**.
