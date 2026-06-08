# Brainstorm: Auth Register

- Need duplicate username handling with deterministic conflict response.
- Must ensure password hash is never exposed in API response.
- Need tests for success, duplicate, login success, login failure.
- Keep logic in router for simplicity at this project scale.
