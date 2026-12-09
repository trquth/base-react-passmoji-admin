# Tasks

## 1. Components

- [x] 1.1 `WModal` (scrim with 24px padding, z-index 50, widths, internal scroll, focus trap, Escape, focus return, no scrim click, 44px close, `role="dialog"` or `alertdialog`)
- [x] 1.2 `WConfirmModal` (56px mini illustration or 44px circle icon, title, body, secondary + action; `tone` danger or accent; `alertdialog` only when danger)
- [x] 1.3 `WOnceSecretModal` (emoji grid or mono box, only-time line or amber note, optional replaced note, Copy, primary action, no Escape close; `closable` adds the X for tokens and client secrets)
- [x] 1.4 `WLoadingModal` (simple, steps, slow, done; z-index 70) and `use-loading-gate` (opens at once for writes, slow state after 8 s, Cancel aborts with `AbortController`, "Cancelled" message)
- [x] 1.5 `WOutcomeModal` (illustration, title, sentence, optional Error ref, buttons)
- [x] 1.6 `showToast` on sonner (dark, check icon, Dismiss, 3.2 s, one at a time, z-index 60, error variant with `role="alert"`)
- [x] 1.7 `WEmptyState` (in-table and card variants) and `WFormAlert` (`tone` warning or danger)

## 2. Checks and docs

- [x] 2.1 Unit tests: `use-loading-gate` timing (fast, slow, cancel, failure), copy failure fallback, no close on scrim click
- [ ] 2.2 Compare every variant with the "Loading & Modals" boards and the modals inside the Users and Apps boards at 1280px and 390px on `/_components`; keyboard pass (Tab cycles inside, Escape, focus returns)
- [x] 2.3 Docs: update design-guidelines "Common Components" if names change
- [x] 2.4 `pnpm compile && pnpm test && pnpm build`
