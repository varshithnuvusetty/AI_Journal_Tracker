# CHG-001: Add Entry Search Query

## Type

Additive feature

## Summary

Add `q` support to `GET /entries/` so users can filter entries by title or content text.

## Why

Users with growing journals need a lightweight way to find specific entries without scrolling through full history.

## Scope

- Backend: `backend/app/routers/entries.py`
- Tests: `tests/test_entries.py`
- Documentation: spec diff + impact analysis
