# Tasks

## 1. UI

- [ ] 1.1 Router: `/login`, `/users`, `/apps`, `/security`, `/settings`, `/` → `/users`, 404; `DashboardLayout` around the four admin pages
- [ ] 1.2 `DashboardSidebar` (logo, nav with icons and `aria-current`, footer with avatar, name, Sign out, version from `package.json`)
- [ ] 1.3 Phone top bar at 760px and under
- [ ] 1.4 Sign-out confirm modal and toast (calls `admin-auth`'s sign-out once it lands)
- [ ] 1.5 Error boundary page and 404 page
- [ ] 1.6 Admin name in the footer (Blocked on API: `GET /auth/me`; shows "Admin" until then)

## 2. Checks

- [ ] 2.1 Compare with the shell on the Users, Apps, Security and Settings boards at 1280px and 390px; keyboard pass through the nav
