# Capability Spec: Journal Core

This is the living capability specification for the journal application. It
captures the current, in-effect behavior (after applying archived changes
CHG-001..CHG-003). Proposed modifications live under `openspec/changes/` and are
moved to `openspec/changes/archive/` once applied.

## Authentication

- `POST /auth/register` creates a user and returns user-safe fields only
  (no password hash). Duplicate usernames return `409`.
- `POST /auth/login` returns a JWT bearer token for valid credentials;
  invalid credentials return `401`. Login is rate limited.
- Protected routes require `Authorization: Bearer <token>` and resolve the
  current user via `get_current_user`.

## Journal Entries

- `POST /entries/` creates an entry for the current user.
  - If `mood` is provided, it is used as-is (manual override, CHG-002).
  - If `mood` is omitted, the server classifies mood via the LLM.
- `GET /entries/` lists the current user's entries with:
  - pagination (`limit`, `offset`),
  - optional date range (`start_date`, `end_date`),
  - optional text search `q` over title/content (CHG-001).
- `GET /entries/{id}`, `PATCH /entries/{id}`, `DELETE /entries/{id}` operate only
  on entries owned by the current user; others return `404`.

## Weekly Insights

- `GET /insights/weekly/current` returns a live summary for the current week.
- `GET /insights/weekly/last` returns the previous week, cached in
  `WeeklySummary` after first generation.
- `GET /insights/weekly` lists cached summaries; `DELETE /insights/weekly/{week_start}`
  removes a cached summary.
- Insight responses contain `gist`, `overall_sentiment`, `sentiment_score`,
  `themes`, and `cached`.

## Frontend Mood Visualization (CHG-003)

- A monthly calendar colors each day by that day's representative mood
  (most frequent, tie-broken by latest entry), with a 12-mood legend and colored
  entry chips.
- Clicking a day filters the entry list to that day; a clear/show-all control
  restores the full list. Derived from the existing entries response (no new API).

## Operational

- `GET /health` returns `{"status": "ok"}` for liveness checks.
- HTTP requests are logged with method, path, status, and latency via structlog.

## Non-Functional

- Python 3.11+, FastAPI, SQLModel/SQLite.
- Backend test coverage must remain >= 70%.
- Secrets are environment-driven and never committed.
