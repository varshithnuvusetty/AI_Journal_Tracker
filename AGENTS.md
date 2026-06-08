# AGENTS.md

## Project

FastAPI Journal assessment repository with required lifecycle artifacts and interview-focused traceability.

## Primary Artifacts to Read First

1. `requirements_cursor_version_repo_updated.md`
2. `Prompt_project.txt`
3. `specs/journal/spec.md`
4. `specs/journal/plan.md`
5. `specs/journal/tasks.md`
6. `docs/architecture.md`
7. `.cursor/rules/common/project.mdc`

## Workflow

Use this sequence for meaningful tasks:

1. Brainstorm
2. Plan
3. Implement
4. Verify

Do not skip verification when behavior changes.

## Roles

- Planner: maintain lifecycle traceability and documentation alignment.
- Implementer: write clear, maintainable code with minimal complexity.
- Reviewer: identify correctness, security, and maintainability risks.
- Test Writer: expand coverage for changed behavior and regression safety.

## Collaboration Conventions

- Keep explanations plain and interview-ready.
- Prefer small, coherent changes over broad refactors.
- Update related docs after code changes.
- Keep required outputs under `specs/`, `docs/`, `openspec/`, `tests/`.

## Quality Gates

- Backend tests must pass and maintain >=70% coverage.
- Frontend tests should pass for core auth/API flows.
- Security and performance docs must include concrete evidence, not generic text.

## Change Management

- Propose new changes under `openspec/changes/` (proposal, spec diff, tasks, impact analysis).
- After implementation, archive completed changes to `openspec/changes/archive/`.
- Living capability spec: `openspec/specs/journal/spec.md`.
