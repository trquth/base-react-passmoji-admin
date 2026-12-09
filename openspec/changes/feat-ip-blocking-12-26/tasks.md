# Tasks

## 1. Data

- [ ] 1.1 DTOs, mappers (with tests), `IIpRepository` (`list`, `trust`, `untrust`, `block`, `unblock`), `IpRepository` (IPs URL-encoded in paths)
- [ ] 1.2 `IpService`: `validateIp` (IPv4 and IPv6), status text, row actions per state, rules sentence from settings, with tests

## 2. UI

- [ ] 2.1 `use-ips` (server filter and counts, client search), `use-ip-actions`, `use-ip-row-actions`
- [ ] 2.2 `SecurityPage`, `SecurityRulesBanner`, `IpToolbar`, `IpTable`
- [ ] 2.3 `TrustIpModal`, `BlockIpModal`
- [ ] 2.4 Both empty states, skeleton rows, load error with Retry

## 3. Checks and docs

- [ ] 3.1 Compare with Security boards 1 to 5 at 1280px and 390px against the demo-seeded API
- [ ] 3.2 Trust and unblock an IPv6 address end to end

## 4. Design sync (12-08)

- [ ] 4.1 Row "Trust" calls the API directly (no modal), with "Trusting IP…" and the toast
- [ ] 4.2 Drop "Clear search" from the no-match state
- [ ] 4.3 IP text mono 14/500; Apps tried chip 22px, radius 6
- [ ] 4.4 Error toast and reload on 404 from unblock or remove trust
