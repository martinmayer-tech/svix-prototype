# Acceptance evidence - 0000032-log-fidelity

## Checks

| Check | Result |
|-------|--------|
| Semantic coverage | 4 criteria in 2 requirements. Tests name each requirement. |
| Lint | `node --check` passes on the three changed scripts. |
| Typecheck | Not applicable. |
| Test | 137 of 137 pass in a clean clone. `baseline-failures.mjs check` exits 0. |
| Build | Not applicable. |
| Archetype gates | None installed. Exit 0. |
| Consistency, docs, prose, and backlog checks | All exit 0. `check-pr-into-main` passes. |
| Local copy diff | Only `.ravintio-manifest` differs. |
| Self-correction cycles | 2. The archived-log test was dropped, and the docs ship check wanted the overview and the decisions index. |

## Security

- No finding.

## Execution

- The live log check flagged a wrong seconds value with the new text.
- A real-clock GREEN in the same second as its RED exited 2.
- No criterion is `not-verifiable`. See `plan/current/verification-report.md`.

## Search evidence

No report names a missing program.

## Docs edit pass

- Changed docs: `docs/adr/0027-log-fidelity.md`, `docs/decisions-index.md`, `docs/architecture-overview.md`, and four skill files.
- Cycles: 1. `prose-check.mjs check` exits 0.
