# Task Breakdown: AI Journal Platform

Each task is sized to 1-4 hours and includes implementation + tests.

## Task 1: Tooling and repository bootstrap

- Duration: 1 hour
- Deliverables:
  - Git initialized
  - Spec Kit/OpenSpec/ECC initialized
  - Base docs directories present
- Verification:
  - Tool commands available and initialized artifacts committed

## Task 2: Stage 0 and Stage 1 artifacts

- Duration: 2 hours
- Deliverables:
  - `docs/current-state.md`
  - `specs/journal/spec.md`
  - `docs/interview/stage1_questions.md`
- Verification:
  - Artifacts map to requirements and include testable acceptance criteria

## Task 3: Stage 2 technical planning artifacts

- Duration: 2 hours
- Deliverables:
  - `specs/journal/plan.md`
  - `specs/journal/tasks.md`
  - `docs/architecture.md`
  - `docs/interview/stage2_questions.md`
- Verification:
  - Architecture, contracts, and test strategy are internally consistent

## Task 4: Stage 3 AI workflow and project rules

- Duration: 2 hours
- Deliverables:
  - `.cursor/rules/common/project.mdc`
  - `.cursor/skills/test-writer/SKILL.md`
  - `AGENTS.md`
  - `docs/interview/stage3_questions.md`
- Verification:
  - Rules align with FastAPI conventions and lifecycle workflow

## Task 5: Backend migration to required layout

- Duration: 3 hours
- Deliverables:
  - `backend/app/` contains migrated backend
  - `backend/requirements.txt` updated
  - `GET /health` added
  - structlog request logging middleware added
- Tests first:
  - `tests/test_health.py`
  - migrate existing endpoint behavior tests

## Task 6: Backend API tests and coverage gate

- Duration: 4 hours
- Deliverables:
  - `tests/conftest.py`
  - `tests/test_auth.py`
  - `tests/test_entries.py`
  - `tests/test_insights.py`
  - `tests/test_llm.py`
- Verification:
  - `pytest --cov=app --cov-report=term-missing --cov-fail-under=70` passes

## Task 7: React + Tailwind frontend migration

- Duration: 4 hours
- Deliverables:
  - Vite app in `frontend/`
  - Journal workflow implemented in React
  - API client integration with JWT
- Tests first:
  - frontend API client tests
  - auth screen test

## Task 8: Harness traces and Stage 4 interview artifacts

- Duration: 2 hours
- Deliverables:
  - At least 3 trace folders in `docs/harness-traces/`
  - `docs/interview/stage4_questions.md`
- Verification:
  - Each trace has brainstorm/plan/verify evidence

## Task 9: OpenSpec change management examples

- Duration: 3 hours
- Deliverables:
  - Change 1: additive feature (`entry search`)
  - Change 2: modification feature (`mood override on create`)
  - proposals, tasks, spec diff, impact analysis under `openspec/changes/`
  - `docs/interview/stage5_questions.md`
- Verification:
  - Each change has complete propose/apply/archive trail

## Task 10: Stage 6 quality artifacts

- Duration: 3 hours
- Deliverables:
  - `docs/performance.md`
  - `docs/security.md`
  - `docs/code-review.md`
  - `docs/interview/stage6_questions.md`
- Verification:
  - Includes P50/P95/P99, OWASP-focused review, and observability checks

## Task 11: Retrospective and README finalization

- Duration: 2 hours
- Deliverables:
  - `docs/retrospective.md`
  - updated `README.md`
- Verification:
  - Retrospective includes one AI success and one AI failure with correction method
  - README supports full local run and interview walkthrough

## Task 12: Mood calendar and modern UI (CHG-003)

- Duration: 3 hours
- Deliverables:
  - `frontend/src/lib/moods.ts` (mood -> color/label map + helpers)
  - `frontend/src/components/MoodCalendar.tsx` and `MoodLegend.tsx`
  - Calendar/legend wired into `JournalPage`; colored mood chips in `EntryList`
  - Click a day to filter entries to that day
  - `frontend/src/__tests__/MoodCalendar.test.tsx`
  - `scripts/seed_entries.py` for local demo data
  - OpenSpec change archived at `openspec/changes/archive/CHG-003-mood-calendar/`
- Tests first:
  - Calendar day coloring and most-frequent-mood selection
  - Click-to-filter callback and toggle-off
- Verification:
  - `npm run test` and `npm run build` pass; no backend/API changes
