# Tasks

## 1. Scaffold (done in commit 518446f)

- [x] 1.1 Remove the old `src/`, `e2e/`, `e2e-live/`, `package-lock.json`, `playwright.live.config.ts`, `playwright.config.ts`, `test-results/`, `dist/`
- [x] 1.2 Copy PicLingo Admin's `package.json` (exact versions, name `passmoji-admin`), `pnpm-workspace.yaml`, `.nvmrc`, `tsconfig*.json`, `vite.config.ts` (aliases, `/api` proxy), `vitest.config.ts`, `components.json`, `index.html`, `wrangler.toml`, `scripts/` (run, build, deploy, release, manage), `.github/workflows/ci.yml`; rename `piclingo` to `passmoji`
- [x] 1.3 `src/app` (`main.tsx`, `App.tsx` with the error boundary and a router placeholder), `container/app.singleton.ts`, `api/core/api-base.ts` (PicLingo's version; `admin-auth` replaces its refresh logic), `utils/log.util.ts`
- [x] 1.4 `src/app/__tests__/layers.test.ts`
- [x] 1.5 `pnpm install`, `pnpm compile`, `pnpm test`, `pnpm build` pass
- [x] 1.6 Nothing left here: Playwright, `e2e-docker.sh` and the CI e2e step moved to `test-admin-e2e` (its 1.1 and 1.3), and `sync-colors.sh` moved to 2.1

## 2. Tokens

- [x] 2.1 `ColorSchema` with every token in design-guidelines (including the two skeleton colours), `scripts/sync-colors.sh` and `pnpm sync-colors` into `styles/app.css`, `styles/globals.css` (Tailwind v4 + shadcn variables), contrast test
- [x] 2.2 Plex fonts in `public/fonts`, `styles/fonts.css`, `AppTypography`
- [x] 2.3 `app-styles.ts` (radii, shadows, focus ring, page and card layout classes), `AppIcons` (every icon a screen board draws, with the nav and Eye / Eye-off icons)

## 3. Components

- [x] 3.1 Brand: `PassmojiLogo`, `AppIcon`, `public/brand/app-icon.svg`, favicon, `SpotIllustrations` (sent, expired, failed, noresults, connected), the 56px confirm minis (warning triangle with amber or red badge, sign-out door) and the login hourglass and shield
- [x] 3.2 Loading primitives: `BrandLoader`, `WSpinner`, `WProgress`, `WSkeleton`, with reduced-motion CSS
- [x] 3.3 Controls: `WButton` (variants + `pending`), `WIconButton`, `WField`, `WInput`, `WSelect`, `WCheckbox`, `WRadioCard`, `WChoiceGroup`, `WSwitch`, `WSearch`, `WSegmented`
- [x] 3.4 Display: `WBadge`, `WLetterChip`, `WAvatar`, `WEmojiGrid`, `WMaskedCode`, `WCopyField`, `WTable`, `WCard`, `WPageHeader`, `WInfoBanner` (`WFormAlert` is built in `feat-feedback-ui`)
- [x] 3.5 `EmojiCodeUtil` (set of 30, `parse` with the API's rules, `mask`) with tests: spaces, VS16, 19 emojis, a repeat, one outside the set

## 4. Checks and docs

- [ ] 4.1 Dev-only `/_components` page showing every component and state; compare with the Color, Fonts, Icons and Loading & Modals boards at 1280px
- [ ] 4.2 Keyboard and screen-reader check of every control (focus ring, `aria-pressed`, `aria-busy`, labels), and a reduced-motion check of the loading primitives
- [x] 4.3 Docs: update `README.md` (production API address: `VITE_API_URL` with `CORS_ORIGINS`, or the same-origin Pages Function) and `docs/ai-rules` if anything moved
- [x] 4.4 `pnpm compile && pnpm test && pnpm build`
