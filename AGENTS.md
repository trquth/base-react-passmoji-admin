# Passmoji Admin

**Passmoji** is a passwordless sign-in service: one passcode made of 20 emojis signs a person in to every app they are allowed to use (Dicto., Lexigram990, PicLingo). This is its web admin: admins sign in with their own admin passcode, add **users** and give each a one-time **token**, manage the **apps** that accept Passmoji sign-in (client IDs, secrets, redirect addresses, on/off), watch failed sign-ins by **IP** and block abusers, and change **settings** (token lifetime, auto-block rules, admin sign-in). The same app also serves the end-user sign-in page (`/login?app=<clientId>`). Built with Vite + React 19 + TypeScript + Tailwind v4 + shadcn (Radix). Data comes from the NestJS API in `../base-nestjs-passmoji-api` (`VITE_API_URL`, default `/api`, proxied to `http://localhost:3000` in dev). There are no mock repositories: run the API to use the app.

Design source: Claude Design canvas "Passmoji" (pages Login, Users, Apps, Security, Settings, Color, Fonts, Icons, Loading & Modals) — https://claude.ai/artifact/NWaod7h5nFVGVDirc77TT8. The Archive page and the Login "layout options" A, B and C are not built. Architecture follows `base-react-piclingo-admin`.

Where the design and the API disagree: **look and copy come from the design; behaviour and numbers come from the API and the saved Settings.** Design features the API cannot serve yet are specified in full and marked **Blocked on API** in their spec.

## Rules

**You MUST read and follow all documents in `docs/ai-rules/` before executing any task.**

| File | Purpose |
|------|---------|
| `docs/ai-rules/architecture.md` | Project structure, layered architecture, dependency rules, API contract |
| `docs/ai-rules/code-standards.md` | File naming, component export pattern, hook conventions, store pattern, import aliases |
| `docs/ai-rules/design-guidelines.md` | Design tokens (Navy Vault palette, IBM Plex Sans + Mono), style classes, component API references |

> **AI agents must keep documentation up to date. If a task changes the architecture, coding standards, design guidelines or development workflow, update the corresponding files in `docs/ai-rules` as part of the task.**
>
> **AI agents must always update `README.md` when a change affects how to run, build or deploy the project** (setup steps, environment variables, scripts and commands, ports, credentials, deploy targets or URLs) **as part of the same task.**
>
> **AI agents must always list all planned changes and wait for user confirmation before executing them.**
>
> **After finishing one OpenSpec change, stop and wait for the user's review before starting the next.**
>
> **Do not archive a change until the latest verdict in its `review.md` is Pass (or Pass with notes).** Run `/openspec-review-change` first.
>
> **Secrets are shown once.** User tokens, client secrets and admin passcodes MUST NOT be written to storage, stores, logs, URLs or test snapshots.

## Spec-driven changes (OpenSpec)

Features live in `openspec/`: one change and one spec per feature (`openspec/changes/<change>/specs/<capability>/spec.md`). Flow: propose, user confirms, apply (`/openspec-apply-change`), **review (`/openspec-review-change`)**, user reads the report, archive. The review checks the code against the change's spec and the project rules, runs the gates (`openspec validate`, `pnpm compile`, `pnpm test`, `pnpm build`, `pnpm e2e`), and writes `openspec/changes/<change>/review.md` with findings by severity. It never edits code; fixes are a separate apply pass, then the review runs again as a new round. Coding rules stay in `docs/ai-rules/`.

### Spec naming

A **change** is named `<type>-<capability>-<MM-YY>`: the kind of work, the capability it touches, and the month and year it was opened. Its folder is `openspec/changes/<change>/`, and its spec lives at `openspec/changes/<change>/specs/<capability>/spec.md`. The **capability** keeps a plain, stable name with no type and no date, because it outlives the change (it becomes `openspec/specs/<capability>/spec.md` when archived).

- **Type** (one of): `feat` (new feature or screen), `fix` (a bug or a gap against the API or design), `refactor`, `perf`, `style` (visual only), `docs`, `test`, `chore`.
- **Capability**: lower-case kebab-case, ASCII, two or three words, `<area>-<thing>`, a noun phrase for what the admin sees or does: `admin-auth`, `user-tokens`, `client-apps`, `passcode-login`.
- **Date**: `MM-YY` of the month the change was opened, for example `12-26` for December 2026. It never changes after that.
- **Examples**: `feat-user-tokens-12-26`, `fix-admin-auth-idle-toast-12-26`, `style-passcode-login-12-26`.
- **Not allowed**: version suffixes (`-v2`), phase words, the word `spec`, and spaces or capitals.
- **A new screen or feature** uses `feat-` and gets a new capability. A change that only alters requirements of an archived capability uses its type, names that capability, and writes `## MODIFIED Requirements` under `specs/<capability>/spec.md`; the capability must be archived first, so there is a main spec to modify.
- **One concern per change**: if the name needs "and", split it. Behaviour belongs to the capability that owns it, and other specs refer to it by name instead of repeating it.
- Tasks are numbered `1.1`, `2.1`...; requirements start with "The system SHALL..." (or the page or component it is about) and each has at least one WHEN/THEN scenario.
- Every change opened so far follows this rule (`feat-design-system-12-26` ... `test-admin-e2e-12-26`); their capabilities keep their plain names.
