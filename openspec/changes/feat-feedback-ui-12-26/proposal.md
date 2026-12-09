# Proposal

## Why

Every screen confirms risky actions, waits on the API, shows a secret once and reports the result the same way. The design canvas draws these once on the "Loading & Modals" board and again inside the Users and Apps boards. One set of feedback components keeps every screen identical.

## What Changes

- `WModal` base (stacking, widths, focus), `WConfirmModal`, `WOnceSecretModal`, `WLoadingModal` (simple, steps, slow, done) with `use-loading-gate`, `WOutcomeModal` (illustrated result), the dark toast (`showToast`), `WEmptyState` and `WFormAlert`.
- Corrections to the earlier spec, taken from the boards: a click on the scrim never closes a modal; only destructive confirms are `alertdialog`; toast and loading modal stack above other modals.
- The loading primitives (spinner, progress bar, skeleton, brand loader) are built in `design-system`; this change composes them.

## Capabilities

### New Capabilities
- `feedback-ui`: Modals, the confirm pattern, the one-time secret modal, the loading modal, the outcome modal, toasts, empty states and form alerts.

### Modified Capabilities

## Impact

- Adds components in `components/common/{modal,confirm-modal,once-secret-modal,loading-modal,outcome-modal,toast,empty-state,form-alert}` and `hooks/common/use-loading-gate.ts`.
- Depends on `design-system` (tokens, `BrandLoader`, `WSpinner`, `SpotIllustrations`, `WButton`, `WEmojiGrid`). No API calls.
- Screen copy (titles, bodies, button labels, toast texts) belongs to the screen specs; this spec holds the shape and behaviour.
