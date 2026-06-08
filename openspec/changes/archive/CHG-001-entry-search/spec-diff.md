# Spec Diff (CHG-001)

## Added Requirement

`GET /entries/` accepts optional query parameter `q`.

- When present, server filters entries to rows where title or content contains query text.
- Filtering remains scoped to authenticated user entries only.
- Existing pagination and date filters remain valid.
