# Security Review

## Review Scope

- Authentication and token handling
- Entry and insight authorization boundaries
- Input validation and error handling
- Secret handling and dependency posture

## Findings

## High

None identified in current implementation.

## Medium

1. **No token revocation / logout invalidation**
   - JWT remains valid until expiry.
   - Impact: token cannot be force-revoked after compromise.
   - Recommendation: maintain denylist or short-lived access + refresh token pair.

2. **Rate limiting in-memory only**
   - Works for local/single-instance use.
   - Impact: weak protection in distributed deployment.
   - Recommendation: move limiter storage to Redis in multi-instance environments.

## Low

1. **Database file in local project path**
   - Acceptable for assessment/local use.
   - Recommendation: use managed DB and encrypted storage in production.

## OWASP API Top 10 Mapping

- API1 Broken Object Level Authorization: mitigated with user ownership checks.
- API2 Broken Authentication: basic controls present (JWT + password hashing), no revocation yet.
- API3 Broken Object Property Level Authorization: response models avoid password hash exposure.
- API4 Unrestricted Resource Consumption: basic rate limiting is present.
- API8 Security Misconfiguration: `.env` usage and `.gitignore` reduce secret leakage risk.
- API10 Unsafe Consumption of APIs: external LLM calls isolated and guarded by fallback logic.

## Secret Management

- `.env` is excluded from git.
- `.env.example` provides safe template values.
- No hard-coded API keys were introduced.

## Recommended Follow-ups

1. Add refresh-token + revocation flow.
2. Move limiter backend to Redis.
3. Add dependency vulnerability CI check (`pip-audit`, `npm audit` with policy).
