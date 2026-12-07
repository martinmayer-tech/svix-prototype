# Acceptance evidence - 0000002-observability

## Checks

| Check | Result |
|-------|--------|
| Semantic coverage | 4 criteria in 3 requirements. Tests name each requirement. |
| Lint | Not configured. `tsc --noEmit` covers types. |
| Typecheck | `tsc --noEmit` exits 0. |
| Test | 11 of 11 pass in a clean clone. `baseline-failures.mjs check` exits 0. |
| Build | Not applicable. Node.js runs the TypeScript files. |
| Archetype gates | None installed. Exit 0. |
| Consistency, docs, prose, and backlog checks | All exit 0. `check-pr-into-main` passes. |
| Self-correction cycles | 1. The log processor took an options object in SDK 0.302.0. The first test run caught it. |

## Security

- No finding.

## Execution

- OpenObserve and `core-api` ran live. OpenObserve used 232 MiB of memory.
- No criterion is `not-verifiable`. See `plan/current/verification-report.md`.

## Search evidence

No report names a missing program.

## Docs edit pass

- Changed docs: `src/telemetry/component.yml`, `src/telemetry/docs/usage.md`, `src/core-api/component.yml`, `docs/architecture-overview.md`, `README.md`, and ADR-0004.
- Cycles: 1. `prose-check.mjs check` exits 0.
