# Tasks

## 1. UI

- [x] 1.1 Router: `/login`, `/users`, `/apps`, `/security`, `/settings`, `/` → `/users`, not-found; `DashboardLayout` around the four admin pages
- [x] 1.2 `DashboardSidebar` (logo, nav with icons and `aria-current`, hover and focus, footer with avatar, name, Sign out, "Passmoji v{version}" from `api-status`)
- [x] 1.3 `WPageHeader` placement in each page frame (widths 1160 and 880)
- [x] 1.4 Phone top bar at 760px and under
- [x] 1.5 Sign-out confirm modal, loading modal and toast (calls `admin-auth`'s sign-out once it lands)
- [x] 1.6 Error boundary page and not-found page
- [x] 1.7 Admin name and initial in the footer from `GET /admin/me` ("Admin" / "A" while it loads); nav items by role (Owner: Users, Apps, Security, Settings; Admin: Users, Settings; unknown: Users)
- [x] 1.8 `RequireRole("owner")` guard on `/apps` and `/security` showing `admin-accounts`' "can't open" state, with tests for both roles

## 2. Checks and docs

- [ ] 2.1 Compare with the shell on the Users, Apps, Security and Settings boards at 1280px and 390px; keyboard pass through the nav; sign in as an Admin-role account and check the nav and `/apps`
- [x] 2.2 Docs: update the sidebar paragraph in `docs/ai-rules/design-guidelines.md` (nav by role, version from `GET /health`) and the routes in `docs/ai-rules/architecture.md`
- [x] 2.3 `pnpm compile && pnpm test && pnpm build`
