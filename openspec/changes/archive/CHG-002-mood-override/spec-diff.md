# Spec Diff (CHG-002)

## Modified Requirement

For `POST /entries/`:

- If request includes `mood`, backend uses provided value.
- If request omits `mood`, backend classifies mood using AI.
- Existing ownership and persistence behavior remain unchanged.
