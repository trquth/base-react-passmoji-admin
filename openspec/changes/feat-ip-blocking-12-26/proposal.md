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
- Differs from the board on purpose: an unblocked IP stays in the list as "Watching · 0 of N", as the API keeps it.

## Design sync (12-08)

Every Security board (1 to 5) was compared with this spec. Changed to match the boards: "Trust" on a watched row trusts the IP at once instead of opening the Trust modal; the no-match state has no "Clear search"; the IP text is mono 14/500. The unblocked row still stays as "Watching" (API behaviour). API sync: the page is owner-only, and the unblock and remove-trust calls and their 404 messages are named.
