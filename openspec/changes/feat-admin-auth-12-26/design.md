# Design

## Context

- PicLingo's `ApiBase` unwraps `{success, data}` and refreshes on 401. The Passmoji API also wraps successes as `{success:true, data, message, meta?, timestamp}` (API sync 12-08) and errors as `{success:false, error:{code, message, details?, attemptsLeft?, retryAfterSeconds?}, timestamp}`, but has no refresh. Its JWT lasts 12 hours and cannot be refreshed; the server ends a session after the `sessionInactivity` setting and answers 401 "You were signed out after being away. Sign in again."
- The API checks the IP block before the passcode, counts admin failures under the app name "Passmoji Admin", and rejects unknown body fields.

## Goals / Non-Goals

**Goals:**
- One place that turns any failure into `ApiErrorResponse` with `code`, `message`, `attemptsLeft`, `retryAfterSeconds`.
- A session that never outlives the tab or the token, and a clean sign-out on any 401.

**Non-Goals:**
- Refresh tokens, "Keep me signed in", a client-side idle timer (the server owns inactivity).
- Managing admins and roles (`admin-accounts`); this change only sends the email and keeps the `admin` the sign-in returns.

## Decisions

- **`ApiBase` returns the envelope's `data`** (API sync 12-08) and maps errors in `handleError`. A network error or a body without `error.code` becomes `code: "NETWORK"` with "Could not reach Passmoji. Check your connection and try again."
  - *Alternative:* unwrapping in each repository, which repeats itself.
- **403 `ADMIN_ROLE_REQUIRED` is not a sign-out.** `ApiBase` calls `onRoleRequired()`, which shows `admin-accounts`' "can't open" state; the session is kept.
- **401 → signed out, once.** `ApiBase` calls `onSessionExpired(message)` for a 401 on any call except `/auth/admin/signin` and `/auth/signin`; concurrent 401s share one call. The container wires it to clear the session, reset `auth.store` and set `signedOutReason`, which the login page shows as a toast.
- **sessionStorage only**, key `passmoji.session`, `{accessToken, expiresAt}` (`expiresAt` = now + `expiresIn`). A session past `expiresAt` is dropped at start. Blocked storage falls back to memory, so the tab works until reload.
  - *Alternative:* localStorage with "Keep me signed in" as in PicLingo; the design has no such option and the API's 12-hour token makes it a poor fit.
- **Wait text from `retryAfterSeconds`.** `AuthService.waitText(seconds)` rounds up to whole minutes ("12 minutes", "1 minute"), hours from 60 minutes ("2 hours"); `null` means blocked permanently.

## Risks / Trade-offs

- **[A token stolen from sessionStorage works for 12 hours]** → no secrets other than the token are stored; sign-out and passcode rotation end sessions on the server.
- **[The API puts no pause length in a wrong-passcode answer]** → the message leaves out "for N minutes" until it does (see `passcode-login`).
