# Proposal

## Why

The four admin pages share one frame: the navy sidebar with the sections, the admin's name, Sign out and the version, and one page header pattern.

## What Changes

- `DashboardLayout` with `DashboardSidebar`, the router with the four admin routes and `/login`, `WPageHeader` placement, the phone top bar, the error page and 404.
- Sign out: icon button, confirm modal, toast, back to sign-in.

## Capabilities

### New Capabilities
- `app-shell`: Sidebar navigation, page frame, phone layout, sign-out entry point, error and not-found pages.

### Modified Capabilities

## Impact

- Adds `pages/layout/*`, `stores/shell/shell.store.ts`, the router in `app/App.tsx`.
- Sign-out behaviour (clearing the session, `POST /auth/signout`) belongs to `admin-auth`; until it lands the button only shows the confirm.
- The admin's name and role come from `GET /admin/me` (`admin-accounts`).

## Design sync (12-08)

The shell was compared on the Users, Apps, Security and Settings boards (sidebar, footer, sign-out confirm): it matches. API sync: the admin's name is no longer blocked (`GET /admin/me`), and the nav shows only Users for the Admin role.
