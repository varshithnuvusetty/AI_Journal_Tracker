# AI Workflow

How AI tooling was used across the engineering lifecycle for this repository.
This complements `AGENTS.md` (roles/conventions) and `.cursor/rules/` (concrete
guardrails).

## Workflow loop

Every meaningful task followed: Brainstorm -> Plan -> Implement -> Verify.
Verification (tests, coverage, build) is never skipped when behavior changes.

## Stage-by-stage tool usage

- Stage 0 - Audit: AI summarized the existing codebase into
  `docs/current-state.md` to identify reuse candidates and migration risks.
- Stage 1 - Requirements: AI drafted `specs/journal/spec.md` with testable
  acceptance criteria from the prompt and requirements docs.
- Stage 2 - Technical Plan: AI produced `specs/journal/plan.md`,
  `specs/journal/tasks.md`, and `docs/architecture.md` (with Mermaid diagrams).
- Stage 3 - AI Tooling: project rules in `.cursor/rules/`, a custom
  `test-writer` skill in `.cursor/skills/`, and `AGENTS.md` set conventions so AI
  output stays aligned with FastAPI patterns and the lifecycle.
- Stage 4 - TDD Implementation: tests were written/updated first; traces are in
  `docs/harness-traces/` (auth, entries, weekly insights). Coverage gate >= 70%.
- Stage 5 - Change Management: OpenSpec spec-driven flow under `openspec/`;
  completed changes are archived in `openspec/changes/archive/` (CHG-001 entry
  search, CHG-002 mood override, CHG-003 mood calendar).
- Stage 6 - QA: `docs/performance.md`, `docs/security.md`, `docs/code-review.md`.

## Guardrails that made AI reliable

- `pytest` coverage gate and frontend Vitest/build as objective signals.
- Single-responsibility modules (e.g. `llm.py`) to keep AI edits localized.
- Explicit ownership checks and rate limits called out in rules so AI preserves
  them on every change.

## Where AI struggled

See `docs/retrospective.md` for concrete success and failure cases, including
Windows toolchain bootstrapping issues and how they were detected and corrected.
