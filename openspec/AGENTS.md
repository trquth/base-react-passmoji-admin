# OpenSpec Instructions

Instructions for AI assistants working in this repo.

## Workflow
1. Read `openspec/project.md` for stack, structure and glossary.
2. Current truth lives in `openspec/specs/<capability>/spec.md`.
3. Proposed work lives in `openspec/changes/<change-id>/` (`proposal.md`, `tasks.md`, optional `design.md`, and delta specs under `specs/`).
4. Create a proposal before adding features, changing behavior or architecture. Skip it for bug fixes that restore specified behavior, typos and formatting.
5. Implement by working through `tasks.md` in order, ticking each box when done.
6. After a change ships, move it to `openspec/changes/archive/` and merge its deltas into `specs/`.

## Spec naming
A **change** is named `<type>-<capability>-<MM-YY>`: the kind of work, the capability it touches, and the month and year it was opened. Folder: `openspec/changes/<change>/`; spec: `openspec/changes/<change>/specs/<capability>/spec.md`. The **capability** has a plain, stable name with no type and no date; it becomes `openspec/specs/<capability>/spec.md` when archived.
- **Type**: `feat`, `fix`, `refactor`, `perf`, `style`, `docs`, `test`, `chore`.
- **Capability**: lower-case kebab-case, ASCII, two or three words, `<area>-<thing>`, a noun phrase for what the admin sees or does (`user-tokens`, `ip-blocking`).
- **Date**: `MM-YY` of the month opened (`11-26` = November 2026); never changes.
- **Not allowed**: version suffixes (`-v2`), phase words, the word `spec`, spaces, capitals.
- **New screen or feature**: `feat-` plus a new capability. Changing an archived capability uses its type, names that capability and writes `## MODIFIED Requirements`.
- **One concern per change**: if the name needs "and", split it.
- Tasks are numbered `1.1`, `2.1`...; requirements start with "The system SHALL..." (or the page or component it is about) and each has at least one WHEN/THEN scenario.

## Spec format
- `### Requirement: <name>` followed by a sentence containing SHALL or MUST.
- Every requirement has at least one `#### Scenario: <name>` with `- **WHEN** ...` and `- **THEN** ...` lines.
- Delta files use `## ADDED Requirements`, `## MODIFIED Requirements`, `## REMOVED Requirements`.

## Commands (if the CLI is installed)
- `openspec list` — active changes
- `openspec show <id>` — view a change or spec
- `openspec validate <id> --strict` — check formatting
- `openspec archive <id>` — archive after deployment
