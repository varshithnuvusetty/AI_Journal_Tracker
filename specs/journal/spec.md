# Feature Specification: AI Journal Platform

**Feature branch**: `journal-core-assessment`  
**Created**: 2026-05-28  
**Status**: Implemented  
**Input**: Requirements from `requirements_cursor_version_repo_updated.md` and project prompt.

## Target Users

- Individual users who want a private daily journaling tool.
- Users who want AI-assisted emotional labeling and weekly reflection summaries.
- Interview reviewers who need clear, testable, traceable engineering artifacts.

## Problem Statement (WHY)

Users need a simple personal journaling system that supports secure accounts, reliable journal entry management, and meaningful AI-generated insights without requiring manual analysis. The project must also demonstrate a complete AI-assisted engineering lifecycle suitable for technical interview evaluation.

## Goals (WHAT)

1. Provide secure account creation and authentication.
2. Provide user-scoped journal CRUD operations.
3. Provide AI mood classification for new entries.
4. Provide AI weekly insight summaries.
5. Provide complete process artifacts and traceability required by the assessment.

## User Stories

1. As a new user, I can register an account so my journal is private.
2. As a registered user, I can log in and receive a token for authenticated requests.
3. As an authenticated user, I can create, view, update, and delete only my own entries.
4. As an authenticated user, when I create an entry, I receive an AI mood label.
5. As an authenticated user, I can request a weekly AI summary of my writing.
6. As an authenticated user, I can see my moods on a monthly calendar and click a day to view that day's entries.
7. As a reviewer, I can inspect specs, plans, tasks, tests, QA outputs, and change records.

## Acceptance Criteria

### Authentication

- `POST /auth/register` creates a user and returns user-safe fields only.
- Duplicate usernames return conflict status.
- `POST /auth/login` returns a bearer token when credentials are valid.
- Invalid credentials return unauthorized status.

### Journal Entry Management

- Authenticated users can create, list, fetch, update, and delete entries.
- Entry operations are user-scoped; cross-user access is blocked.
- List endpoint supports pagination and optional date filtering.

### AI Features

- Entry creation performs server-side mood classification.
- Weekly insight endpoints return summary, sentiment, and themes.
- If LLM is unavailable, journal CRUD remains functional.

### Frontend Mood Visualization (CHG-003)

- A monthly calendar colors each day by that day's representative mood (most
  frequent mood, tie-broken by the latest entry).
- A legend maps all 12 mood labels to their colors; entry mood is shown as a
  colored chip using the same mapping.
- Clicking a calendar day filters the entry list to that day; a clear/show-all
  control restores the full list.
- The calendar is derived from the existing entries response with no new API.

### Repository and Process Artifacts

- Repository has required structure (`backend/`, `frontend/`, `tests/`, `specs/`, `docs/`, `openspec/`).
- Required stage documents exist and are coherent.
- At least two documented change-management cases are present.
- Retrospective includes one AI success and one AI failure case with correction strategy.

## Scope Boundaries

### In Scope

- Username/password auth with JWT.
- Journal CRUD and AI mood/insight capabilities.
- Required assessment lifecycle artifacts and QA reports.
- React + Tailwind frontend for core user flow.

### Out of Scope

- OAuth/social login.
- Multi-tenant org features.
- Real-time collaboration.
- Native mobile apps.

## Non-Functional Requirements

- Backend runtime: Python 3.11+ with FastAPI and Pydantic v2.
- Tests use pytest; backend coverage must be at least 70%.
- API responds with structured HTTP status semantics for expected error classes.
- Secrets are environment-driven and not committed.
- Health check endpoint is available for operational readiness.
- Documentation must remain interview-readable and traceable across stages.
