# CHG-002: Allow Mood Override on Create

## Type

Modifying existing feature behavior

## Summary

Allow `POST /entries/` to respect a client-provided `mood` value when present, while keeping AI classification as default when `mood` is omitted.

## Why

Users may want to explicitly correct or set mood labels when AI interpretation does not match user intent.

## Scope

- Backend route update in `backend/app/routers/entries.py`
- Test coverage update in `tests/test_entries.py`
- Spec diff and impact analysis documentation
