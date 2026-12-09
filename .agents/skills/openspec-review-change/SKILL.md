---
name: openspec-review-change
description: Review the code of an OpenSpec change against its spec and the project rules, run the project's checks, and write the findings to review.md in the change folder. Use when the user wants to review a change after apply and before archive. Also use when the user says "openspec review", "review change", or "review code for <change>". Never edits code or specs.
allowed-tools: Bash(openspec:*), Bash(pnpm:*), Bash(git:*)
license: MIT
compatibility: Requires openspec CLI and pnpm. Project-local skill: `openspec update` does not overwrite it.
metadata:
  author: passmoji-admin
  version: "1.0"
---

Review the code of one OpenSpec change against its spec and the project rules, record the result in `openspec/changes/<change>/review.md`, and say whether the change may be archived. **Never edit code or specs during the review**: fixes are a separate apply pass.

**Where it fits:** propose → user confirms → apply → **review (this skill)** → user reads the report → archive. A change is archived only when its latest verdict in `review.md` is **Pass**. This is a prompt-level gate: the archive skill reads it from `openspec/config.yaml` (`operations.archive.guidance`), but a person can still run `openspec archive` directly.

**Project check:** run `openspec list --json` and read `root`. If it is `null`, this project does not use OpenSpec: stop and say so; never run `openspec init` or create `openspec/` files.

**Input**: optionally a change name (e.g. `feat-admin-auth-12-26`). If omitted, infer it from the conversation, auto-select when only one change is active, otherwise run `openspec list --json` and ask. Announce "Reviewing change: <name>".

**Steps**

1. **Load context**
   ```bash
   openspec status --change "<name>" --json
   openspec instructions apply --change "<name>" --json
   ```
   Read every path in `contextFiles` (proposal, design, `specs/**/spec.md`, `tasks.md`) and the project rules the review enforces: `AGENTS.md` and everything in `docs/ai-rules/`. If a previous `review.md` exists, read it: this is a new round (see step 8).

2. **Run the gates** and record, for each, the command, pass or fail, and the counts. Run them from the repo root, one at a time:
   - `openspec validate "<name>"`
   - `pnpm compile`
   - `pnpm test`
   - `pnpm build`
   - `pnpm e2e` (desktop and phone, mocked API)
   - `pnpm e2e:smoke` only when `E2E_API_URL`, `E2E_ADMIN_EMAIL` and `E2E_ADMIN_PASSCODE` are already set in the environment; otherwise record "not run (no API credentials)". Never ask for or write a passcode.
   A failing gate is a finding (High) with the first failing output quoted briefly.

3. **Task completeness**: from `openspec instructions apply` list every unticked task with its `sourcePath` and `line`. A task that is a manual check (compare with a board, keyboard or screen-reader pass, a run against a real API) is reported as "manual, open", not as a failure. Any other unticked task is a finding (Medium), and a ticked task whose behaviour is not in the code is a finding (High).

4. **Spec conformance**: for each requirement and each scenario in the change's specs, find the evidence in the code (`file:line`) and in the tests (unit or e2e test name), and give it a status: **Covered**, **Partial** (say what is missing), **Missing**, or **Blocked on API** (the spec marks it so). For a large spec, read-only Explore agents may check groups of requirements in parallel; you own the final table and re-check every Partial or Missing they report.

5. **Code review** the files the change touches (the tasks name them; use `git log`/`git diff` for the change's commits when it has any). Look for real defects, not style:
   - correctness: wrong logic, off-by-one, unhandled null, wrong status or error code handling;
   - async and races: stale responses, double submit, state set after unmount, work that outlives a closed modal;
   - security: a token, client secret or admin passcode written to storage, a store, a log, a URL or a test snapshot; unsafe HTML; open redirects; a request that should carry the token and does not;
   - accessibility: names and roles, focus return, keyboard, contrast, reduced motion;
   - layering: pages and components never import services, repositories or the container (`src/app/__tests__/layers.test.ts` checks it);
   - "look and copy come from the design; behaviour and numbers come from the API and the saved Settings"; an API gap must be marked **Blocked on API** in the spec;
   - no `any`, `@ts-ignore` or `console.*` outside the logger; the docs and `README.md` updated when a standard or a run step changed; the change name follows `<type>-<capability>-<MM-YY>`.
   Prove each finding: quote the line, or reproduce it with a small command or test. Do not report something you could not show.

6. **Drift**: behaviour the code has that no spec states, and spec text no code satisfies. Both are listed.

7. **Write the report** to `openspec/changes/<name>/review.md` from `template.md` in this skill's folder (copy its shape exactly). Give each finding a stable id (`R1-1`, `R1-2`, ...: round, number), a severity, the place, the problem, the evidence and a suggested fix.
   Severity: **High** = wrong behaviour, a security or secret-handling fault, a failing gate, or a ticked task not done. **Medium** = a missing or partial requirement, an unhandled error path, a missing test for specified behaviour, an unticked automated task. **Low** = polish, small gaps, notes.
   Verdict: **Pass** needs every gate green (smoke may be "not run"), no open High or Medium finding, and no unticked automated task. **Pass with notes** is Pass with open Low findings. Anything else is **Changes requested**.

8. **Later rounds**: when `review.md` exists, keep it and add a "Round N" section: re-run the gates, mark each earlier finding **fixed** (with the evidence), **still open**, or **accepted** (only with the user's reason, written down), add new findings with ids `RN-x`, and update the Verdict line at the top to the latest round.

9. **Show the summary in chat**: verdict, gate results, finding counts by severity, and the table of open findings. Then ask which to fix (`AskUserQuestion`: fix all High and Medium, pick findings, or none). Do not fix anything yourself. If the verdict is **Pass** or **Pass with notes**, say the change may be archived (`openspec-archive-change`); otherwise say it may not, and why.

**Guardrails**
- Read-only for code and specs; the only file this skill writes is `openspec/changes/<name>/review.md`.
- Evidence over opinion: every finding has a place and a proof.
- Never put a token, secret or passcode into `review.md` or the chat.
- Do not mark anything fixed without re-running its check.
- Keep the report short enough to read: group Low findings, and do not restate passing requirements beyond the coverage table.
