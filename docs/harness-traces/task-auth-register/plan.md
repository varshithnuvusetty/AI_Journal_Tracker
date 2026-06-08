# Plan: Auth Register

1. Reuse existing register/login route logic in `app/routers/auth.py`.
2. Write tests first in `tests/test_auth.py`.
3. Validate duplicate user and invalid password outcomes.
4. Verify with `pytest --cov=app --cov-report=term-missing --cov-fail-under=70`.
