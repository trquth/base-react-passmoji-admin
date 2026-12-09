# Tasks

## 1. Components

- [ ] 1.1 `WModal` (scrim, focus trap, Escape, focus return, `role="dialog"` / `alertdialog`, 44px close)
- [ ] 1.2 `WConfirmModal` (mini illustration or icon, title, body, cancel + action; `tone` danger or accent)
- [ ] 1.3 `WOnceSecretModal` (emoji grid or mono box, note, Copy, primary action, no scrim or Escape close; `closable` adds the X for tokens and client secrets)
- [ ] 1.4 `WLoadingModal` (simple, steps, slow, done) and `use-loading-gate` (shows after 0 ms for writes, 8 s slow state, cancel)
- [ ] 1.5 `showToast` on sonner (dark, check icon, Dismiss, 3.2 s, one at a time)
- [ ] 1.6 `WEmptyState` (illustration, title, sentence, optional action)

## 2. Checks

- [ ] 2.1 Unit tests: `use-loading-gate` timing, copy failure fallback
- [ ] 2.2 Compare every variant with the "Loading & Modals" boards at 1280px and 390px on `/_components`; keyboard pass (Tab cycles inside, Escape, focus returns)
- [ ] 2.3 Update design-guidelines "Common Components" if names change

## 3. Design sync (12-08)

- [ ] 3.1 `closable` X on token and client-secret modals; plain or amber "only time" line by kind
- [ ] 3.2 Copy-failure toast text by kind
- [ ] 3.3 `WFormAlert` tones: warning (default) and danger
- [ ] 3.4 Skeleton shimmer values and reduced motion
