# Acceptance evidence - 0000004-partner-receiver

## Checks

| Check | Result |
|-------|--------|
| Semantic coverage | 4 criteria in 4 requirements. Tests name each requirement. |
| Lint | Not configured. `tsc --noEmit` covers types. |
| Typecheck | `tsc --noEmit` exits 0. |
| Test | 27 of 27 pass in a clean clone. Both stack tests pass live. `baseline-failures.mjs check` exits 0. |
| Build | Not applicable. Node.js runs the TypeScript files. |
| Archetype gates | None installed. Exit 0. |
| Consistency, docs, prose, and backlog checks | All exit 0. `check-pr-into-main` passes. |
| Self-correction cycles | 1. `Webhook.verify` returns no payload in this SDK version. 2. The core-api bump needed one more design path. |

## Security

- No finding.

## Execution

- Svix delivered live to two receivers with bearer and API-key auth.
- No criterion is `not-verifiable`. See `plan/current/verification-report.md`.

## Search evidence

No report names a missing program.

## Docs edit pass

- Changed docs: `src/partner-receiver/component.yml`, `src/partner-receiver/docs/receiver-guide.md`, `src/core-api/docs/events.md`, `docs/architecture-overview.md`, `README.md`, and ADR-0006.
- Cycles: 1. `prose-check.mjs check` exits 0.
