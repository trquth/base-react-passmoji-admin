# Review: <change-name>

- **Change:** `<change-name>`
- **Date:** <YYYY-MM-DD>
- **Commit reviewed:** `<short hash>` (<clean | N files changed since>)
- **Latest verdict:** <Pass | Pass with notes | Changes requested> (Round <N>)

## Gates

| Gate | Command | Result | Notes |
|---|---|---|---|
| Spec valid | `openspec validate <change-name>` | pass / fail | |
| Typecheck | `pnpm compile` | pass / fail | |
| Unit tests | `pnpm test` | pass / fail | N passed |
| Build | `pnpm build` | pass / fail | |
| E2E (mocked API) | `pnpm e2e` | pass / fail | N passed (desktop + phone) |
| Smoke (real API) | `pnpm e2e:smoke` | pass / fail / not run | reason if not run |

## Findings

| Id | Severity | Place | Problem | Evidence | Suggested fix | Status |
|---|---|---|---|---|---|---|
| R1-1 | High / Medium / Low | `file:line` | | quoted line or reproduction | | open / fixed / accepted |

## Requirement coverage

| Requirement | Scenario | Code | Test | Status |
|---|---|---|---|---|
| | | `file:line` | unit or e2e test name | Covered / Partial / Missing / Blocked on API |

## Tasks

- Unticked tasks (`tasks.md:line`): <list, each marked automated or manual>

## Drift

- In code, not in spec: <list or none>
- In spec, not in code: <list or none>

## Known deviations and Blocked on API

- <list or none>

## Round history

- **Round 1** (<date>): <one line: verdict and counts>
