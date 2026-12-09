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

## Design sync (12-08)

The "Loading & Modals" boards and every page's modals were compared with this spec. Changed to match the boards: the user-token and client-secret modals have an X (only the admin-passcode ones have none); the "only time" line is plain muted text except for the client secret; "Clear search" only where the board has it. Added: copy-failure toasts per kind, form alert colours (amber in most forms, red in admin-account modals and on sign-in), the loading boards' example copy, and the skeleton shimmer values.
