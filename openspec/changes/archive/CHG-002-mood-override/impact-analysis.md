# Impact Analysis (CHG-002)

## API

- Backward compatible: clients can continue omitting `mood`.
- New optional behavior for clients that send `mood`.

## Data

- No schema change needed (field already exists).

## Risks

- User-specified mood may reduce consistency with AI-generated tags.
- Tradeoff accepted for user control and explainability.

## Validation

- Covered by `tests/test_entries.py::test_create_entry_allows_manual_mood_override`.
