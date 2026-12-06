# Proposal

## Why

The admin runs on an in-memory mock. The Passmoji API (`base-nestjs-passmoji-api`) now exists, so the admin must talk to it for real: sign in, users and tokens, apps, security and settings.

## What Changes

- An HTTP client behind the existing `Api` interface that calls the Passmoji API under `/api` with a bearer session token.
- Sign-in uses the API's `accessToken`; any 401 ends the session and returns to the login page.
- Apps are identified by ID (not D/L/P letters); users list apps by ID, IP rows list app names.
- The mock stays available (`VITE_USE_MOCK=1`, and in tests) so the UI can run without the API.

## Capabilities

### New Capabilities
- `api-client`: HTTP client for the Passmoji API with bearer session, error mapping, 401 handling and a dev proxy.

### Modified Capabilities

## Impact

- Adds `src/lib/api/http.ts`, `auth-store.ts`; changes API types (`appIds`, `redirectUri`), the Users, Apps, Security and Login features, `vite.config.ts` (dev proxy).
- Needs the API running (`SEED_DEMO=true` gives matching demo data).
- Out of scope: sending tokens by email or in-app message (`POST /admin/users/:id/tokens/send`), the sent-token log page.
