# Proposal

## Why

The four admin pages (Users, Apps, Security, Settings) share one frame on the design canvas: the navy sidebar with the sections, the admin's name, Sign out and the version, one page header pattern, and a sign-out confirm. They also share the router, the error page and the not-found page.

## What Changes

- `DashboardLayout` with `DashboardSidebar`, the router with the four admin routes and `/login`, `WPageHeader` placement, the phone top bar, the error page and the not-found page.
- Sign out entry point: icon button, confirm modal, loading, toast, back to sign-in.
- Role-aware navigation from `GET /admin/me`: an Owner sees Users, Apps, Security and Settings; an Admin-role account sees Users and Settings (Settings then shows only the Admin account card).
- A router guard on the owner-only routes `/apps` and `/security`.
- The footer's "Passmoji v{version}" comes from the API's `GET /health`.

## Capabilities

### New Capabilities
- `app-shell`: Sidebar navigation, page frame, phone layout, sign-out entry point, routes, error and not-found pages.

### Modified Capabilities

## Impact

- Adds `pages/layout/*`, `stores/shell/shell.store.ts`, the router in `app/App.tsx`.
- Depends on `design-system`, `feedback-ui` (confirm modal, loading modal, toast), `admin-accounts` (`GET /admin/me`: name and role, the "can't open" state) and `api-status` (`GET /health`: version).
- Sign-out behaviour (clearing the session, `POST /auth/signout`) belongs to `admin-auth`.
- The not-found and error pages are not drawn on the design; their copy is set here.
