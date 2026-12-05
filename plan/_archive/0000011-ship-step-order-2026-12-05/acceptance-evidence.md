# Acceptance evidence - 0000011-ship-step-order

## Checks

| Check | Result |
|-------|--------|
| Semantic coverage | 6 criteria in 2 requirements. `tests/ship-order.test.mjs` names each requirement id. |
| Lint | `node --check` passes on `workflow-metrics.mjs` and the new test. |
| Typecheck | Not applicable. The pack is plain JavaScript. |
| Test | 91 of 91 pass in a clean clone. The baseline holds no failures. |
| Build | Not applicable. |
| Archetype gates | None installed. Exit 0. |
| Consistency, docs, prose, and backlog checks | All exit 0. |
| Self-correction cycles | 1. The REST call showed two runs per head. Step 5 now names the earliest. |

## Security

- No critical or high finding.
- Two low findings, both accepted. See `plan/current/security-report.md`.

## Execution

- 6 criteria verified by tests, CLI runs, a REST call, and a search.
- No criterion is `not-verifiable`. See `plan/current/verification-report.md`.

## Search evidence

No report names a missing program.

## Docs edit pass

- Changed docs: `docs/architecture-overview.md`, `docs/decisions-index.md`, `docs/adr/0014-roadmap-review-backlog.md`, `docs/adr/0015-ship-step-order.md`.
- Cycles: 1. `prose-check.mjs check` exits 0.
