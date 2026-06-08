# Retrospective

## Process

AI gave the biggest productivity gain during migration planning and repetitive artifact generation (spec/plan/task shells, interview docs, and change-record scaffolding). The slowest part was tool bootstrapping and compatibility fixes on Windows (Node/npm path issues, Spec Kit non-interactive setup quirks).

## Harness & Skills

The strongest practical flow was:

1. Brainstorm (identify risks and hidden dependencies)
2. Plan (define minimal diff)
3. Implement (focused edits)
4. Verify (tests + coverage + build)

Most value came from Verify because it forced objective correctness signals. The least valuable phase was over-detailed planning for trivial file moves; for small updates, shorter plans were enough.

## AI Collaboration

### Case where AI helped

AI accelerated conversion from a working but non-compliant project into a requirements-aligned structure with clear traceability artifacts, while preserving key business behavior.

### Incremental feature after migration

The mood calendar (CHG-003) was a clean post-migration increment: a frontend-only
feature that reused the existing entries response with no backend/API/schema
change. Centralizing the mood-to-color mapping in one module (`lib/moods.ts`)
kept the calendar, legend, and entry chips consistent, and the change still
followed the full Plan -> Implement -> Verify loop with new Vitest coverage.

### Case where AI was wrong

During setup, AI attempted a Spec Kit install command using a non-existent `latest` tag format and initially relied on unavailable npm tooling from the environment path. This caused setup failures.

### How the error was detected

- Command output errors (`tag not found`, `npm/npx not recognized`) made the issue explicit.
- Follow-up verification commands (`where`, version checks) confirmed root causes.

### How it was corrected

- Installed full Node.js distribution to get npm/npx.
- Resolved actual Spec Kit tag and reran install.
- Used explicit command variants and non-interactive confirmation flow.

## Reflection

If repeating this project, I would:

1. Stabilize the local toolchain first with a dedicated setup script.
2. Add CI early for backend tests and frontend tests.
3. Start with a small LLM abstraction boundary to simplify fallback and benchmarking.

For team scale, this workflow is effective when:

- Spec/task/change templates are standardized.
- Verification gates are automated.
- Ownership of docs/tests is enforced alongside feature delivery.

Without those guardrails, teams risk producing artifacts that look complete but drift from actual code behavior.
