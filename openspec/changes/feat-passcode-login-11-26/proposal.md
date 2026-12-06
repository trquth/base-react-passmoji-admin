# Proposal

## Why

People sign in to apps, and the admin signs in to this console, with one emoji passcode.

## What Changes

- Split-panel login page with show/hide passcode, wrong-passcode and paused states, success view and admin mode.

## Capabilities

### New Capabilities
- `passcode-login`: Split-panel login page with show/hide passcode, wrong-passcode and paused states, success view and admin mode.

### Modified Capabilities

## Impact

- Adds `src/features/auth/` (login page, admin session, idle timeout) and `POST /auth/verify`, `POST /admin/session`.
