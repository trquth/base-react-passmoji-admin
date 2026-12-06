# Proposal

## Why

The admin must create users and issue, replace and revoke their emoji tokens.

## What Changes

- Users table with search and filters, add user, one-time token view, replace and revoke, plus the emoji token generator.

## Capabilities

### New Capabilities
- `user-tokens`: Users table with search and filters, add user, one-time token view, replace and revoke, plus the emoji token generator.

### Modified Capabilities

## Impact

- Adds `src/features/users/`, `src/lib/emoji-token/` and the `/users` API.
