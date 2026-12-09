# Review: feat-admin-auth-12-26

- **Change:** `feat-admin-auth-12-26`
- **Date:** 2026-12-09
- **Commit reviewed:** `f6797c0` (working tree: only the review-flow files differ; no source changes)
- **Latest verdict:** Changes requested (Round 1)

## Gates

| Gate | Command | Result | Notes |
|---|---|---|---|
| Spec valid | `openspec validate feat-admin-auth-12-26` | pass | |
| Typecheck | `pnpm compile` | pass | |
| Unit tests | `pnpm test` | pass | 128 passed, 17 files |
| Build | `pnpm build` | pass | |
| E2E (mocked API) | `pnpm e2e` | pass | 110 passed (desktop + phone) |
| Smoke (real API) | `pnpm e2e:smoke` | not run | no API credentials in the environment |

## Findings

| Id | Severity | Place | Problem | Evidence | Suggested fix | Status |
|---|---|---|---|---|---|---|
| R1-1 | High | `src/services/auth/auth.service.ts:63-66`; spec "Sign out" (`specs/admin-auth/spec.md:131`) | The sign-out call carries no `Authorization` header, so the API cannot revoke the session and the token stays valid until `expiresAt`. | `signOut()` starts `auth.signOut()` and then calls `session.clear()`; the request interceptor reads the token when the request is built, after the clear. Reproduced with axios and a local server: it logged `Authorization: (none)`. `shell.spec.ts:49` only checks that the call was sent. | Read the token first and send it explicitly (or clear after the request is built), then clear. Change the spec to "call `POST /auth/signout` with the current token, then clear the session"; add a unit test and an e2e check on the header. | open |
| R1-2 | Medium | `src/app/bootstrap.ts:8`, `src/pages/layout/Guards.tsx:30` | After a reload, one failed `GET /admin/me` (network, 5xx) leaves the role unknown for good: `RequireOwner` shows a skeleton forever, with no error and no Retry. A 401 is fine (it ends the session). | `loadMe()` returns `null` on any error and nothing retries; `role === null && !roleBlocked` renders `WSkeleton`. Spec "Session" has no scenario for this. | Keep a "role failed" state with a Retry, or retry once; add a spec scenario and an e2e test with `/admin/me` failing. | open |
| R1-3 | Low | `src/services/auth/auth.service.ts:43-44` | `signInAdmin` accepts an `AbortSignal` and ignores it (`void signal`). | The line `void signal;`. | Pass it to the repository or drop the parameter. | open |

## Requirement coverage

Checked at requirement level against the code, the 128 unit tests and the e2e specs (`auth`, `login`, `shell`); a scenario-by-scenario table is left for the next round.

| Requirement | Scenario | Code | Test | Status |
|---|---|---|---|---|
| API responses and errors | all five | `src/api/core/api-base.ts` | `api-base.test.ts`, swagger contract test | Covered |
| Network failures | no connection, no body | `api-base.ts` (`handleError`) | `api-base.test.ts` | Covered |
| Wait time | body, header only, permanent | `api-base.ts`, `auth.service.ts` `toFailure` | `api-base.test.ts`, `auth.spec.ts` | Covered |
| Wrong role | wrong role | `api-base.ts`, `Guards.tsx` | `shell.spec.ts` | Covered |
| No refresh, no secrets in logs | both | `api-base.ts` | `api-base.test.ts` | Covered |
| Admin sign-in | all six | `auth.service.ts`, `session.local-repo.ts` | `auth.spec.ts`, unit tests | Covered |
| Session | reload, new tab | `session.local-repo.ts`, `bootstrap.ts` | `session` unit tests | Partial (no failed `/admin/me` case, R1-2) |
| Signed out by the API | three | `api-base.ts`, `auth.store.ts` | `auth.spec.ts` | Covered |
| Route guards | deep link | `Guards.tsx` | `shell.spec.ts` | Covered |
| Sign out | API down | `auth.service.ts:63` | `shell.spec.ts:49` | Partial (token not sent, R1-1) |
| End-user sign-in call | app turned off | `auth.service.ts` `signInApp` | `login.spec.ts` | Covered |

## Tasks

- No unticked tasks in `tasks.md`.

## Drift

- In code, not in spec: none found.
- In spec, not in code: the "Sign out" wording describes the order that causes R1-1.

## Known deviations and Blocked on API

- None for this change. Mutating flows are tested against the mock only; the smoke run is read-only and was not run here.

## Round history

- **Round 1** (2026-12-09): Changes requested. 1 High, 1 Medium, 1 Low. Pilot run of the review flow.
