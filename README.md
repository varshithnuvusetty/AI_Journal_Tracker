# FastAPI Journal

AI-powered personal journaling: secure accounts, per-entry mood classification, weekly
reflective summaries, and an interactive mood calendar — built with FastAPI, React, and
Google Gemini.

A full-stack application developed with a structured, spec-driven engineering process
(TDD, OpenSpec change management, and documented QA).

---

## What It Does

1. You register and log in to a private journal account (JWT).
2. You write daily entries with a title and content.
3. The backend classifies each entry's mood using Google Gemini (or you can set mood manually).
4. Entries are stored per user with ownership checks on every read/update/delete.
5. You can search entries by title or content and filter by date.
6. Weekly insight endpoints summarize your writing — live for the current week, cached for past weeks.
7. The React UI shows a **mood calendar** where each day is colored by that day's mood (12 moods, distinct colors).
8. Click a calendar day to filter the entry list to that day; mood chips and a legend match the calendar colors.
9. Structured request logging and a `/health` endpoint support operational checks.

---

## Architecture Overview

```text
frontend/  (React + Vite + Tailwind + TypeScript)
    ↕  HTTP (Vite proxy in dev; FastAPI static mount in prod)
backend/   (FastAPI + SQLModel + Pydantic)
    ├── /auth      — register, login (JWT)
    ├── /entries   — CRUD, search, mood on create
    ├── /insights  — weekly summaries (live + cached)
    └── /health    — liveness

External:
    Google Gemini  — mood classification + weekly analysis
    SQLite         — local persistence (journal.db)
```

For the full architectural decision record, see [docs/architecture.md](docs/architecture.md).

---

## Project Structure

```text
FASTAPI_JOURNAL/
├── README.md
├── AGENTS.md              # AI collaboration roles and conventions
├── pytest.ini             # pythonpath = backend
├── requirements.txt
├── .cursor/
│   ├── rules/             # Project Cursor rules
│   └── skills/            # Custom skills (e.g. test-writer)
├── specs/journal/         # Requirements spec, technical plan, tasks
├── openspec/
│   ├── specs/journal/     # Living capability spec
│   └── changes/archive/   # Completed changes (CHG-001..CHG-003)
├── docs/
│   ├── superpowers/specs/ # Brainstorming design docs
│   ├── architecture.md
│   ├── performance.md
│   ├── security.md
│   ├── code-review.md
│   ├── retrospective.md
│   └── harness-traces/    # TDD session traces
├── backend/
│   ├── requirements.txt
│   ├── .env.example
│   └── app/
├── frontend/
│   └── src/
└── tests/
    ├── conftest.py
    ├── test_auth.py
    ├── test_entries.py
    ├── test_insights.py
    ├── test_health.py
    └── services/
        └── test_llm.py
```

---

## Prerequisites

| Tool   | Version | Notes        |
| ------ | ------- | ------------ |
| Python | 3.11+   | Backend      |
| pip    | latest  | Backend deps |
| Node.js| 18+     | Frontend     |
| npm    | 9+      | Frontend deps |

Optional: Google Gemini API key for live mood/insight generation ([free tier](https://aistudio.google.com/app/apikey)).

---

## Quick Start

### 1. Clone and set up the backend

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1   # Windows
# source .venv/bin/activate     # macOS/Linux
pip install -r backend/requirements.txt
copy .env.example .env         # Windows
# cp .env.example .env          # macOS/Linux
```

Edit `.env` — minimum for local dev:

```env
JOURNAL_SECRET_KEY=<long-random-string>
GEMINI_API_KEY=<optional; mood/insights need it for live AI>
```

### 2. Set up the frontend

```powershell
cd frontend
npm install
```

### 3. Run the backend

From the **repo root**:

```powershell
uvicorn app.main:app --reload --app-dir backend
```

API: http://127.0.0.1:8000 · Docs: http://127.0.0.1:8000/docs

Or from `backend/` (reference style):

```powershell
cd backend
uvicorn app.main:app --reload
```

### 4. Run the frontend (dev)

```powershell
cd frontend
npm run dev
```

Open http://127.0.0.1:5173

### 5. Production frontend (served by API)

```powershell
cd frontend
npm run build
```

Then open http://127.0.0.1:8000/app/

### 6. Seed demo data (optional)

Register a user in the UI, then from the repo root:

```powershell
python scripts/seed_entries.py <username>
```

Inserts 18 entries across different dates and all 12 moods (for trying the calendar).

---

## Running Tests

From the **repo root** (with venv active):

```powershell
pytest
pytest --cov=app --cov-report=term-missing --cov-fail-under=70
```

Frontend:

```powershell
cd frontend
npm run test
npm run build
```

---

## API Reference

Interactive docs at `/docs` when the backend is running.

| Method | Endpoint | Auth | Description |
| ------ | -------- | ---- | ----------- |
| POST | `/auth/register` | No | Create account |
| POST | `/auth/login` | No | Login, returns JWT |
| POST | `/entries/` | Yes | Create entry (AI mood or manual override) |
| GET | `/entries/` | Yes | List entries (`q`, date filters, pagination) |
| GET | `/entries/{id}` | Yes | Get one entry |
| PATCH | `/entries/{id}` | Yes | Update entry |
| DELETE | `/entries/{id}` | Yes | Delete entry |
| GET | `/insights/weekly/current` | Yes | Live current-week summary |
| GET | `/insights/weekly/last` | Yes | Cached previous-week summary |
| GET | `/health` | No | Liveness check |

Protected routes require `Authorization: Bearer <token>`.

---

## Environment Variables

| Variable | Default | Description |
| -------- | ------- | ----------- |
| `JOURNAL_SECRET_KEY` | dev placeholder | JWT signing key — change in production |
| `JOURNAL_JWT_ALGORITHM` | HS256 | JWT algorithm |
| `JOURNAL_TOKEN_EXPIRE_MIN` | 60 | Token lifetime (minutes) |
| `JOURNAL_RATE_LIMIT_LOGIN` | 5/minute | Login rate limit |
| `JOURNAL_RATE_LIMIT_CREATE_ENTRY` | 30/minute | Entry create rate limit |
| `JOURNAL_RATE_LIMIT_INSIGHTS` | 10/minute | Insights rate limit |
| `GEMINI_API_KEY` | (empty) | Google Gemini API key |
| `GEMINI_MODEL` | gemini-2.5-flash | Gemini model |
| `GEMINI_TIMEOUT_SECONDS` | 30 | LLM request timeout |

See [.env.example](.env.example) for the full template.

---

## Engineering Process

This project follows a structured 6-stage process. See [docs/ai-workflow.md](docs/ai-workflow.md) for how AI tooling was used at each stage.

| Stage | Artifacts |
| ----- | --------- |
| 0 | [docs/current-state.md](docs/current-state.md) |
| 1 | [specs/journal/spec.md](specs/journal/spec.md) |
| 2 | [specs/journal/plan.md](specs/journal/plan.md), [docs/architecture.md](docs/architecture.md) |
| 3 | [.cursor/rules/](.cursor/rules/), [AGENTS.md](AGENTS.md) |
| 4 | [tests/](tests/), [docs/harness-traces/](docs/harness-traces/) |
| 5 | [openspec/changes/archive/](openspec/changes/archive/) |
| 6 | [docs/performance.md](docs/performance.md), [docs/security.md](docs/security.md), [docs/code-review.md](docs/code-review.md) |

Completed OpenSpec changes:

- **CHG-001** — entry search (`q` query parameter)
- **CHG-002** — manual mood override on create
- **CHG-003** — mood calendar UI + click-to-filter

---

## Key Design Decisions

| Decision | Choice | Why |
| -------- | ------ | --- |
| Auth | JWT + scrypt | Stateless sessions; simple dependency injection |
| ORM | SQLModel + SQLite | Zero-setup local dev; easy to explain |
| LLM | Single `llm.py` module | One place for Gemini calls; easy to mock in tests |
| Frontend | React + TypeScript + Tailwind | Modern UI with mood calendar; typed API client |
| Calendar mood | Most-frequent mood per day | Simple, explainable; count badge + click-to-filter for detail |

Full rationale: [docs/architecture.md](docs/architecture.md)
