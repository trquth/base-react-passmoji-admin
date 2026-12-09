# Design

## Context

- PicLingo's `ApiBase` unwraps `{success, data}` and refreshes on 401. The Passmoji API also wraps successes as `{success:true, data, message, meta?, timestamp}` and errors as `{success:false, error:{code, message, details?, attemptsLeft?, retryAfterSeconds?}, timestamp}`, but has no refresh. Its JWT lasts 12 hours and cannot be refreshed; the server ends a session after the `sessionInactivity` setting and answers 401 "You were signed out after being away. Sign in again."
- The API checks the IP block before the passcode, counts admin failures under the app name "Passmoji Admin", and rejects unknown body fields.

## Goals / Non-Goals

**Goals:**
- One place that turns any failure into `ApiErrorResponse` with `code`, `message`, `details`, `attemptsLeft`, `retryAfterSeconds`.
- A session that never outlives the tab or the token, and a clean sign-out on any 401.

**Non-Goals:**
- Refresh tokens, "Keep me signed in", a client-side idle timer (the server owns inactivity).
- Managing admins and roles (`admin-accounts`); this change only sends the email and keeps the `admin` the sign-in returns.

## Decisions

- **`ApiBase` returns the envelope's `data`** and maps errors in `handleError`. `NETWORK` ("Could not reach Passmoji. Check your connection and try again.") is a client-only code, used only when the request failed or no answer came back (offline, DNS, CORS refusal, timeout). An answer that is not JSON or has no `error.code` (a proxy page, a crash) is mapped by its status the way the API's own filter does: 5xx → `INTERNAL_ERROR` "Something went wrong.", 401 → `UNAUTHORIZED`, 403 → `FORBIDDEN`, 404 → `NOT_FOUND`, other 4xx → `UNPROCESSABLE`.
  - *Alternative:* unwrapping in each repository, which repeats itself.
- **No refresh.** PicLingo's refresh logic (`refreshAuthToken`, `retryAfterRefresh`, `NO_REFRESH_PATHS` with `/auth/login` and `/auth/refresh`) is removed: the Passmoji API has no refresh route and admin sign-in is `POST /auth/admin/signin`.
- **Request bodies are never logged.** They carry `passcode` and `ownerPasscode`. The request log keeps the method and path only; the response log keeps the status, method, path and error `code`.
- **403 `ADMIN_ROLE_REQUIRED` is not a sign-out.** `ApiBase` calls `onRoleRequired()`, which shows `admin-accounts`' "can't open" state; the session is kept.
- **401 `UNAUTHORIZED` → signed out, once.** `ApiBase` calls `onSessionExpired(message)` for a 401 whose code is `UNAUTHORIZED` (or a code-less 401) on any call except `/auth/admin/signin` and `/auth/signin`; concurrent 401s share one call. A 401 `INVALID_CREDENTIALS` is a wrong passcode (sign-in, or the owner's passcode on `POST /admin/admins` and `DELETE /admin/admins/:id`), never a sign-out. The container wires it to clear the session, reset `auth.store` and set `signedOutReason`, which the login page shows as a toast.
- **sessionStorage only**, key `passmoji.session`, `{accessToken, expiresAt}` (`expiresAt` = now + `expiresIn`). A session past `expiresAt` is dropped at start. Blocked storage falls back to memory, so the tab works until reload.
  - *Alternative:* localStorage with "Keep me signed in" as in PicLingo; the design has no such option and the API's 12-hour token makes it a poor fit.
- **Wait time: body first, header second.** `ApiBase` reads `error.retryAfterSeconds`; when the body has no such key it reads the `Retry-After` header (the API exposes it to listed origins through CORS, pending API change `fix-http-contract-cors-headers-12-26`). `retryAfterSeconds: null` means a permanent block, and the header is then ignored. `AuthService.waitText(seconds)` rounds up to whole minutes ("12 minutes", "1 minute"), hours from 60 minutes ("2 hours").

## Risks / Trade-offs

- **[A token stolen from sessionStorage works for 12 hours]** → no secrets other than the token are stored; sign-out and passcode rotation end sessions on the server.
- **[The API puts no pause length in a wrong-passcode answer]** → the message leaves out "for N minutes" until it does (see `passcode-login`).
