# Brainstorming: AI Journal Platform

This document captures the early design exploration (Brainstorm phase of the
Brainstorm -> Plan -> Implement -> Verify workflow) before the specification and
technical plan were finalized.

## Problem framing

Users want a private journaling tool that adds value beyond plain text storage:
automatic mood labeling per entry and a weekly reflective summary, without manual
analysis. The repository must also demonstrate a complete, traceable AI-assisted
engineering lifecycle.

## Options considered

### Mood classification placement
- Inline at entry-create time (chosen): simplest mental model; user sees the mood
  immediately. Tradeoff: adds LLM latency to the write path.
- Background/async enrichment: lower write latency, but adds a job/queue and
  eventual-consistency complexity not justified at this scope.

### Weekly insight generation
- On-demand for the current week + cached for past weeks (chosen): balances
  freshness with cost. Past weeks are immutable, so caching in `WeeklySummary`
  avoids repeat LLM calls.
- Always-live generation: simpler, but wasteful and slower for historical weeks.

### LLM integration boundary
- Single isolated module `llm.py` with helpers (`classify_mood`, `analyze_week`)
  (chosen): keeps provider details in one place and makes mocking trivial in
  tests. A full provider-abstraction layer was rejected as over-engineering for a
  single provider.

### Persistence
- SQLite + SQLModel (chosen): zero-setup local dev, easy to explain, and the ORM
  abstracts a future PostgreSQL move.

### Resilience
- Journal CRUD must remain fully functional when the LLM is unavailable; insight
  and mood features degrade gracefully with safe fallbacks.

## Hidden dependencies / risks surfaced

- Timezone handling for grouping entries by day (later relevant to the mood
  calendar) — group by local date.
- Rate limiting on auth and write endpoints to avoid abuse.
- Ownership checks on every entry/insight access to prevent cross-user leakage.

## Outcome

These decisions fed directly into `specs/journal/spec.md`, `specs/journal/plan.md`,
and `docs/architecture.md`.
