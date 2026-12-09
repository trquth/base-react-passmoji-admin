# Proposal

## Why

Passmoji blocks IP addresses after repeated wrong passcodes. Admins need to see them, unblock a mistake, block an abuser for good, and trust known networks. Boards "Security · every view" 1 to 5.

## What Changes

- Security page: auto-block banner from Settings, search, "Filter by status" with counts, the IP table with actions per state, Trust an IP, Block permanently, Unblock, Remove trust, two empty states.

## Capabilities

### New Capabilities
- `ip-blocking`: List watched, blocked and trusted IPs; trust, block, unblock and untrust them.

### Modified Capabilities

## Impact

- Adds IP DTOs, mappers (with tests), `IIpRepository`, `IpRepository`, `IpService` (`validateIp`, row actions, status text, rules sentence), `use-ips`, `use-ip-actions`, `use-ip-row-actions`, `pages/security/*`.
- Uses `GET /admin/security/ips`, `POST /admin/security/ips/trust`, `DELETE /admin/security/ips/:ip/trust`, `POST /admin/security/ips/:ip/block`, `DELETE /admin/security/ips/:ip/block`, `GET /admin/settings` (banner).
- Success toasts are written in the client: the API answers `message: "OK"` for trust and block and 204 for remove trust.
- Differs from the board on purpose: the board removes an unblocked row from its list, but the API keeps the IP, so it stays as "Watching · 0 of N".
- Adds the shield-with-check illustration (drawn only on the Security board, not on the Icons board) to `SpotIllustrations`.
