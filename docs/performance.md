# Performance Report

## Scope

Measured API latencies for:

- `GET /entries/`
- `POST /entries/`

## Method

- Script: `scripts/perf_probe.py`
- Local run with `fastapi.testclient`
- Sample size:
  - 80 requests for `GET /entries/`
  - 40 requests for `POST /entries/`
- Limiter disabled for controlled measurement.

## Baseline Metrics (ms)

| Endpoint | P50 | P95 | P99 |
|---|---:|---:|---:|
| `GET /entries/` | 2.83 | 4.46 | 5.31 |
| `POST /entries/` | 719.69 | 2049.48 | 3168.17 |

## Bottleneck Analysis

- `GET /entries/` is fast and stable because it performs local DB reads only.
- `POST /entries/` is slower due to LLM mood classification on create.
- Tail latency spikes (P95/P99) align with external model call variability.

## Optimization Decisions

Applied in this migration:

- Kept request logging middleware for visibility (`elapsed_ms` per request).
- Preserved fallback behavior so create does not fail when classification is unavailable.

Recommended next optimizations:

1. Add async queue/offline mood enrichment mode for low-latency writes.
2. Cache deterministic mood for repeated title/content hash patterns.
3. Add timeout guardrail with lower timeout for create path classification.

## Observability Tie-In

- Middleware logs method, path, status, and elapsed time.
- `/health` endpoint added for readiness checks.
