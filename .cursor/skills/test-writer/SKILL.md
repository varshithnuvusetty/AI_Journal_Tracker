# Test Writer Skill

## Purpose

Generate practical tests for this FastAPI Journal project with focus on behavior, security boundaries, and regression safety.

## Scope

- Backend pytest tests under `tests/`
- Frontend Vitest tests under `frontend/src/__tests__/`

## Rules

1. Prefer behavior-driven tests over implementation-detail assertions.
2. For backend routes, test success path plus key error paths.
3. Always include auth boundary tests where route is protected.
4. Mock Gemini network requests; never call real external APIs in test runs.
5. Keep fixtures reusable but simple.
6. Avoid brittle snapshot-heavy testing unless needed.

## Expected Backend Coverage Areas

- Auth registration and login
- Entry CRUD ownership checks
- Weekly insight caching behavior
- Health endpoint response

## Expected Frontend Coverage Areas

- Auth form behavior
- API client token handling
- Error display behavior
