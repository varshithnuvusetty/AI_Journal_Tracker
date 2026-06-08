# Technical Plan: AI Journal Platform

## Architecture Choice

Keep a straightforward monolithic FastAPI app with a thin router-centric structure:

- `backend/app/main.py` wires app, middleware, routers, static frontend serving.
- `backend/app/routers/*.py` hold endpoint orchestration.
- Shared modules: `models.py`, `database.py`, `security.py`, `llm.py`, `deps.py`, `limiter.py`.

### Why this approach

- Fastest path to assessment compliance.
- Easiest to explain and defend in interview.
- Reuses existing stable business logic with minimal rewrite risk.

### Simpler alternatives considered

- Keep root-level `app/` layout unchanged.
- Skip frontend migration and keep vanilla UI.

### Why alternatives rejected

- Root-level layout fails required repository structure.
- Frontend migration to React + Tailwind was explicitly selected.

### More complex alternatives rejected

- Full service/repository layering.
- Async SQLAlchemy + migration-heavy redesign.

These were rejected because they add explanation burden and implementation risk without requirement-driven value.

## Data Model

- `User`: id, username, hashed_password, created_at
- `JournalEntry`: id, user_id, title, content, mood, created_at, updated_at
- `WeeklySummary`: user_id + week_start unique key, gist/sentiment/themes cache

## API Contracts

### Auth

- `POST /auth/register`
- `POST /auth/login`

### Entries

- `POST /entries/`
- `GET /entries/` (filters + pagination)
- `GET /entries/{entry_id}`
- `PATCH /entries/{entry_id}`
- `DELETE /entries/{entry_id}`

### Insights

- `GET /insights/weekly/current`
- `GET /insights/weekly/last`
- `GET /insights/weekly`
- `DELETE /insights/weekly/{week_start}`

### Operational

- `GET /health`

## Frontend Plan

- React + Vite + Tailwind application under `frontend/`.
- Screens/components:
  - Auth panel (login/register)
  - Journal entry form
  - Entry list with delete and colored mood chips
  - Weekly insights panel
  - Mood calendar + legend (CHG-003)
- Mood color mapping centralized in `frontend/src/lib/moods.ts` (single source
  of truth for calendar, legend, and chips); colors applied inline to avoid a
  Tailwind safelist.
- Calendar is computed from the existing entries response; clicking a day filters
  the list (client-side state only, no new API).
- JWT in local storage for session continuity.

## Testing Plan

- Backend: pytest integration tests for auth, entries, insights, and health.
- Backend unit tests for LLM helpers.
- Frontend: Vitest + React Testing Library for auth page, API client, and mood
  calendar (day coloring, most-frequent-mood selection, click-to-filter).
- Coverage gate: `pytest --cov=app --cov-report=term-missing --cov-fail-under=70` (root `pytest.ini` sets `pythonpath = backend`).

## Sequence Diagrams

```mermaid
flowchart LR
  ui[ReactUI] -->|POST /auth/login| auth[AuthRouter]
  auth --> sec[security.py]
  sec --> ui
```

```mermaid
flowchart LR
  ui[ReactUI] -->|POST /entries/| entries[EntriesRouter]
  entries --> llm[llm.classify_mood]
  entries --> db[(SQLite)]
  db --> entries
  entries --> ui
```

```mermaid
flowchart LR
  ui[ReactUI] -->|GET /insights/weekly/last| insights[InsightsRouter]
  insights --> cache[(WeeklySummary)]
  insights --> llm[llm.analyze_week]
  insights --> ui
```
