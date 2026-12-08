# Proposal

## Why

Every screen confirms risky actions, waits on the API, shows a secret once and reports results the same way. One set of feedback components keeps them identical (board "Passmoji – Loading and modals").

## What Changes

- `WModal` base, `WConfirmModal`, `WOnceSecretModal`, `WLoadingModal` (simple, steps, slow, done) with `use-loading-gate`, the dark toast (`showToast`) and `WEmptyState`.

## Capabilities

### New Capabilities
- `feedback-ui`: Modals, the confirm pattern, the one-time secret modal, the loading modal, toasts and empty states.

### Modified Capabilities

## Impact

- Adds components in `components/common/{modal,loading-modal,toast,empty-state}` and `hooks/common/use-loading-gate.ts`.
- Depends on `design-system`. No API calls.
