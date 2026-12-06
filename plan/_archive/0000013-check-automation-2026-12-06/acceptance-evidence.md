# Acceptance evidence - 0000013-check-automation

## Checks

| Check | Result |
|-------|--------|
| Semantic coverage | 3 criteria in 2 requirements. Five tests name REQ-001 and one test names REQ-002. |
| Lint | `node --check` passes on the changed script and the new test file. |
| Typecheck | Not applicable. |
| Test | 99 of 99 pass in a clean clone. `baseline-failures.mjs check` exits 0. |
| Build | Not applicable. |
| Archetype gates | None installed. Exit 0. |
| Consistency, docs, prose, and backlog checks | All exit 0. |
| Self-correction cycles | 0. |

## Security

- No critical or high finding.
- One low finding, accepted: a backtick in a test name gives a false `new:` line.

## Execution

- P3 ran the baseline script on TAP output for the first time, with no manual step.
- P2 ran the docs ship check before its full suite.
- No criterion is `not-verifiable`. See `plan/current/verification-report.md`.

## Search evidence

No report names a missing program.

## Docs edit pass

- Changed docs: `docs/adr/0017-check-automation.md`, `docs/decisions-index.md`, `docs/architecture-overview.md`.
- Cycles: 1. `prose-check.mjs check` exits 0.
