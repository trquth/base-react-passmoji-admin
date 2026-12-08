# Tasks

## 1. Scaffold

- [ ] 1.1 Remove the old `src/`, `e2e/`, `e2e-live/`, `package-lock.json`, `playwright.live.config.ts`, `test-results/`, `dist/`
- [ ] 1.2 Copy PicLingo Admin's `package.json` (exact versions, name `passmoji-admin`), `pnpm-workspace.yaml`, `.nvmrc`, `tsconfig*.json`, `vite.config.ts` (aliases, `/api` proxy), `vitest.config.ts`, `components.json`, `index.html`, `wrangler.toml`, `scripts/`, `.github/workflows/ci.yml`; rename `piclingo` to `passmoji`
- [ ] 1.3 `src/app` (`main.tsx`, `App.tsx` with the error boundary and a router placeholder), `container/app.singleton.ts`, `api/core/api-base.ts` (shape only; errors in `admin-auth`)
- [ ] 1.4 `src/app/__tests__/layers.test.ts`
- [ ] 1.5 `pnpm install`, `pnpm compile`, `pnpm test`, `pnpm build` pass

## 2. Tokens

- [ ] 2.1 `ColorSchema` with every token in design-guidelines, `pnpm sync-colors` into `styles/app.css`, contrast test
- [ ] 2.2 Plex fonts in `public/fonts`, `styles/fonts.css`, `AppTypography`
- [ ] 2.3 `app-styles.ts` (radii, shadows, focus ring, page and card layout classes), `AppIcons`

## 3. Components

- [ ] 3.1 Brand: `PassmojiLogo`, `AppIcon`, `BrandLoader`, `SpotIllustrations`, `public/brand/app-icon.svg`, favicon
- [ ] 3.2 Controls: `WButton` (variants + `pending`), `WIconButton`, `WField`, `WInput`, `WSelect`, `WCheckbox`, `WRadioCard`, `WChoiceGroup`, `WSwitch`, `WSearch`, `WSegmented`
- [ ] 3.3 Display: `WBadge`, `WLetterChip`, `WAvatar`, `WEmojiGrid`, `WMaskedCode`, `WCopyField`, `WTable`, `WCard`, `WPageHeader`, `WInfoBanner`, `WFormAlert`, `WSkeleton`
- [ ] 3.4 `EmojiCodeUtil` (set of 30, grapheme split, VS16 strip, `mask`) with tests

## 4. Checks and docs

- [ ] 4.1 A dev-only `/_components` page showing every component and state; compare with the Color, Fonts and Icons boards at 1280px
- [ ] 4.2 Keyboard and screen-reader check of every control (focus ring, `aria-pressed`, labels)
- [ ] 4.3 Rewrite `README.md` (pnpm 12, scripts, API proxy, deploy); update `docs/ai-rules` if anything moved
