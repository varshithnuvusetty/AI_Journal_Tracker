# FastAPI Journal Constitution

This is the non-negotiable governing document for the FastAPI Journal project.
The AI reads this before every session. All agents, skills, and commands follow
these principles.

## Project Identity

**Name:** FastAPI Journal
**Domain:** Private journaling with AI mood labeling and weekly insights
**Stack:** FastAPI (Python 3.11+) + React (TypeScript) + SQLModel/SQLite + Google Gemini
**Purpose:** Deliver a secure personal journal with per-entry mood classification
and cached weekly reflective summaries, alongside a complete, traceable
AI-assisted engineering lifecycle.

## Core Principles

### I. API-First
Every feature starts with an API contract. The Pydantic/SQLModel `response_model`
is defined before implementation begins. No endpoint ships without a declared
response schema.

### II. Test-First (NON-NEGOTIABLE)
No implementation ships without tests written first: tests are authored in the
RED state, then implementation turns them GREEN, then refactor. Backend coverage
must stay >= 70%. LLM (Gemini) calls are mocked in tests so suites are
deterministic and offline.

### III. Security by Default
All journal and insight endpoints require authentication via `get_current_user`;
public routes (e.g. `/health`, register, login) are the explicit exception.
Passwords are hashed (scrypt) and never returned in any response. Ownership is
enforced on every entry and insight access. All secrets load from environment
variables and are never hardcoded or committed.

### IV. Simplicity Over Cleverness
If a simpler implementation satisfies the requirement, choose it. Prefer fewer,
small, focused files; explicit code; clear naming. Keep LLM integration isolated
in `llm.py`. Every architectural decision must be explainable in 60 seconds.

### V. Observability
Every request emits a structured log line (method, path, status, duration) via
structlog. The health endpoint must accurately reflect liveness. Errors are
handled and logged with context, never silently swallowed.

## Technology & Structure Constraints

- Backend source lives in `backend/app/`; tests in `tests/` (`tests/services/`
  for unit tests). Imports use the `app.*` convention (`pytest.ini` sets
  `pythonpath = backend`).
- Frontend is React + Vite + Tailwind (TypeScript) under `frontend/`.
- Persistence is SQLite via SQLModel in development; the ORM keeps a future
  PostgreSQL move low-cost.
- Required lifecycle artifacts live under `specs/`, `docs/`, `openspec/`, `tests/`.

## Scope

**In scope:**
- User authentication (register, login, JWT)
- Per-user journal CRUD with ownership checks
- AI mood classification on entry create (with manual override)
- Weekly AI insight summaries (current week live, past weeks cached)
- Frontend mood visualization (calendar + legend)

**Out of scope (unless added via an OpenSpec change):**
- OAuth/social login and sharing features
- Multi-tenant organization features
- Real-time collaboration / WebSockets
- Native mobile apps

## Quality Standards

- Backend test coverage: >= 70% (`pytest --cov=app`).
- Frontend core flows covered by Vitest; `npm run build` must succeed.
- Secrets validated as environment-driven; none committed.
- Security findings at HIGH/CRITICAL must be resolved before any PR.

## Development Workflow

Every meaningful task follows: Brainstorm -> Plan -> Implement -> Verify.
Verification (tests, coverage, build) is never skipped when behavior changes.
Docs are kept in sync with code, preserving traceability from requirement to
test to QA artifact.

## Change Management

All new features or API-contract changes go through OpenSpec: a `proposal.md`
plus spec diff, tasks, and impact analysis under `openspec/changes/`, archived to
`openspec/changes/archive/` once applied. No ad-hoc changes to existing endpoints
without a proposal.

## Governance

This constitution supersedes other practices. Amendments require an entry in the
change log (via OpenSpec) and a corresponding update here. All reviews verify
compliance; added complexity must be justified against Principle IV.

**Version**: 1.0.0 | **Ratified**: 2026-06-08 | **Last Amended**: 2026-06-08
