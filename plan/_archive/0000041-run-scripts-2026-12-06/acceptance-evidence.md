# Acceptance evidence - 0000041-run-scripts

## Checks

| Check | Result |
|-------|--------|
| Semantic coverage | 3 criteria in 3 requirements. Tests name each requirement. |
| Lint | `node --check` passes on both scripts. |
| Typecheck | Not applicable. |
| Test | 159 of 159 pass in a clean clone. `baseline-failures.mjs check` exits 0. |
| Build | Not applicable. |
| Archetype gates | None installed. Exit 0. |
| Consistency, docs, prose, and backlog checks | All exit 0. `check-pr-into-main` passes. |
| Local copy diff | Only `.ravintio-manifest` differs. |
| Self-correction cycles | 1. The first block slice in `run-archive.mjs` cut at its own heading. |

## Security

- No finding.

## Execution

- `run-start.mjs` and `run-archive.mjs` ran live in a clone of `HEAD`.
- No criterion is `not-verifiable`. See `plan/current/verification-report.md`.

## Search evidence

No report names a missing program.

## Docs edit pass

- Changed docs: `docs/adr/0033-run-scripts.md`, `docs/decisions-index.md`, `docs/architecture-overview.md`, the P0 start reference, and the ship and north-star skills.
- Cycles: 1. `prose-check.mjs check` exits 0.
