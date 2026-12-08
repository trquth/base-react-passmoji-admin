# CODE STANDARDS

## File Naming

| Type | Convention | Suffix | Example |
|------|-----------|--------|---------|
| React component | PascalCase | `.tsx` | `UsersTable.tsx` |
| Common component | PascalCase + `Wrapper` | `.tsx` | `ButtonWrapper.tsx` |
| Drawer / modal component | PascalCase + `Drawer` / `Modal` | `.tsx` | `AddUserModal.tsx`, `ConfirmModalWrapper.tsx` |
| Page | PascalCase + `Page` | `.tsx` | `UsersPage.tsx` |
| Hook | kebab-case, `use-` prefix | `.ts` (never `.tsx`) | `use-users.ts` |
| Service | kebab-case | `.service.ts` | `user.service.ts` |
| HTTP repository | kebab-case | `.repo.ts` | `user.repo.ts` |
| Storage repository | kebab-case | `.local-repo.ts` | `session.local-repo.ts` |
| Model | kebab-case | `.model.ts` | `user.model.ts` |
| API DTO | kebab-case | `-request.model.ts` / `-response.model.ts` | `user-response.model.ts` |
| API mapper | kebab-case file, `<src>To<Target>Mapper` function | `.mapper.ts` | `userResponseToModelMapper` |
| Store | kebab-case | `.store.ts` | `auth.store.ts` |
| DI container | kebab-case | `.singleton.ts` | `app.singleton.ts` |
| Utility | kebab-case | `.util.ts` | `emoji-code.util.ts` |
| Constants | `app-` + kebab-case | `.ts` | `app-colors.ts` |
| Test | same name | `.test.ts` in a sibling `__tests__/` | `emoji-code.util.test.ts` |
| E2E journey | kebab-case, one file per page or journey | `.spec.ts` in `e2e/specs/` | `user-tokens.spec.ts` |
| E2E fixture / support | kebab-case | `.ts` in `e2e/fixtures/` or `e2e/support/` | `mock-api.ts` |

Folders are kebab-case.

## Component Naming & Export Pattern

Common components live in `src/components/common/<name>/`:

- **File**: PascalCase with `Wrapper` suffix — `ButtonWrapper.tsx`
- **Export alias**: `W` + PascalCase — `WButton`
- **index.ts** re-exports the alias (barrels exist only here and in `shadcn/`):

```ts
// src/components/common/button/index.ts
export { ButtonWrapper as WButton } from "./ButtonWrapper";
export { IconButtonWrapper as WIconButton } from "./IconButtonWrapper";
```

Consumers import the alias through the `@/` path: `import { WButton } from "@/components/common/button";`

Page components are prefixed with their feature: `User*` (Users), `App*` (Apps), `Ip*` / `Security*` (Security), `Settings*`, `Admin*` (Settings › Admins), `Login*`. Brand art (logo, app icon, brand loader, spot illustrations) lives in `components/brand/`.

## Component Rules

- Every component is `export const X: FC<Props> = memo(...)` (generic components cast through `memo`).
- Handlers use `useCallback`; derived values use `useMemo`.
- Split UI sections into `render*()` functions instead of long inline ternaries.
- Merge classes with `cn()` from `~/components/common/shadcn`.
- Never use raw Tailwind palette colors (`bg-blue-900`) or hex values in components — use `AppColors`, `AppTextColors`, `AppStyles` classes or `var(--color-w-*)` tokens (see design-guidelines).
- `async` / `await` only, no `.then()`.
- Real `<button>`, `<a>`/`<Link>`, `<input>` + `<label>`; icon-only buttons get `aria-label`; decorative icons `aria-hidden`.

## Hooks

- Data loading goes through `useAsyncData(tag, loader, deps)` (`hooks/common`) — it handles loading / error / reload and ignores stale responses.
- Writes go through `useMutation(tag, fn)` — returns `undefined` on failure and exposes `pending` / `error`.
- Feature hooks import services from `~/container/app.singleton`; components never do.
- A component whose rules work on its own props (status badge, expiry, row actions) gets a **view-model hook** in `hooks/<feature>/`: props in, render-ready values and handlers out, no JSX and no DOM (the component turns a click into a spot, the hook decides what it means). Examples: `use-ip-row-actions` (which buttons a row shows for its state), `use-settings-draft` (dirty state per card).

## Stores

```ts
const initialState: { user: AdminUserModel | null; signedOut: boolean } = { user: null, signedOut: false };
type AuthState = typeof initialState & { setUser: (user: AdminUserModel | null) => void; reset: () => void };
export const useAuthStore = create<AuthState>()((set) => ({ ...initialState, setUser: (user) => set({ user }), reset: () => set(initialState) }));
```

Always an `initialState` and a `reset()`; type `<Name>State`; hook `use<Name>Store`; stores never import services. Server data is not cached in stores — pages reload it through hooks.

## Services & Repositories

- Services receive repository **interfaces** in the constructor. Static validators (for example `UserService.validateNewUser`, `AppService.validateRedirect`, `IpService.validateIp`) return the exact user-facing message.
- A new backend call = method on the `I*Repository` contract + its HTTP implementation + DTO + mapper (+ mapper test).

## Import Aliases

| Alias | Target |
|---|---|
| `~/*` | `src/*` (default for everything) |
| `@/*` | `src/*` (used for `@/components/common/*`) |
| `~/shadcn/*` | `src/components/common/shadcn/*` |

Configured in `tsconfig.app.json`, `vite.config.ts` and `vitest.config.ts`.

## Package Management

pnpm 12, installed globally (`npm install -g pnpm@12` or `brew install pnpm`), not through Corepack, which cannot run pnpm 11 or newer (version pinned in `packageManager`, install scripts allowed only in `pnpm-workspace.yaml`), exact versions in `package.json`, Node from `.nvmrc`.

## E2E Tests

- **Selectors**: roles and accessible names first (`getByRole`, `getByLabel`), visible text second, `data-testid` only where a page has nothing better (with a comment saying why), never CSS classes. A control that cannot be found by role or name is an accessibility bug: fix the page.
- Import `test` and `expect` from `e2e/support/test.ts`, not `@playwright/test`, so every page gets the mocked API and a session. The smoke tests are the exception: they use `@playwright/test` directly.
- No fixed waits (`waitForTimeout`). Wait on roles, text and states, use `expect.poll` for the request log, and use `page.clock` for timers such as expiry times, the toast and the slow loading state.
- Name each test after the behaviour it checks, and say which capability owns that behaviour in a comment at the top of the file.
- Change the API's answer with `api.on` / `api.fail` / `api.once` inside the test, and assert on what the app sent with `api.sent` / `api.matching`.

## Secrets

- A one-time secret (user token, client secret, admin passcode) lives only in the result of the `useMutation` call that made it and in the props of the modal that shows it. It is dropped when that modal closes.
- Never put a secret in a zustand store, `localStorage` / `sessionStorage`, a URL, `console.*`, an error message, a toast or an e2e screenshot baseline (mask the emoji grid with `mask:` in `toHaveScreenshot`).
- Lists show a secret only masked: the first three emojis and ` •••` (`EmojiCodeUtil.mask`).
