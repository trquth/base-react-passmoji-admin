# Design

## Context

- The API checks `redirectUri` with `^(?!http://)[a-z][a-z0-9+.-]*://\S+$` (case-insensitive): it refuses plain `http://` but accepts any other scheme, including `javascript://` and `file:///`.
- The API returns the new secret once, from `POST /admin/apps` and `POST /admin/apps/:id/secret`. Removing an app does not remove it from users' allowed apps.

## Goals / Non-Goals

**Goals:**
- Refuse unsafe redirect addresses before they reach the API, with the design's message.
- Keep the secret only in the modal that shows it.

**Non-Goals:**
- Editing an app's name, platform, redirect or scopes after it is made (not in the design).
- Signing people out of an app (the API keeps no end-user sessions; the design's copy about it stays as written).

## Decisions

- **Client-side redirect rule is stricter than the API's.** `AppService.validateRedirect` accepts `https://<host>…` or `<scheme>://…` where the scheme is not `http`, `javascript`, `data`, `file`, `vbscript` or `about`. The message is the design's: "Use an https:// address or the app's own scheme. Plain http:// is not safe."
  - *Alternative:* trust the API alone, which today lets `javascript://` through. Raised with the API team as an open item.
- **Toggle with optimistic look, server truth.** The switch moves only after the API answers; while it runs, the loading modal shows, so a failure never leaves the card in a wrong state.
- **Letter tile from the name**: the first letter of the app's name, uppercased; navy when on, `DISABLED_TILE` when off.

## Risks / Trade-offs

- **[Users keep a removed app in their allowed list]** → the Users page ignores app IDs that no longer exist.
