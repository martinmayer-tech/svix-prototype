# Acceptance evidence - 0000036-park-rest-api

## Checks

| Check | Result |
|-------|--------|
| Semantic coverage | 4 criteria in 3 requirements. Tests name each requirement. |
| Lint | `node --check` passes on both changed scripts. |
| Typecheck | Not applicable. |
| Test | 149 of 149 pass in a clean clone. `baseline-failures.mjs check` exits 0. |
| Build | Not applicable. |
| Archetype gates | None installed. Exit 0. |
| Consistency, docs, prose, and backlog checks | All exit 0. `check-pr-into-main` passes. |
| Local copy diff | Only `.ravintio-manifest` differs. |
| Self-correction cycles | 2. The `init` folder defect surfaced at P0, and the docs ship check wanted the overview and the decisions index. |

## Security

- No finding.

## Execution

- A live read of the REST list form returned the right PRs for the encoded head filter.
- A live `init` created a missing log folder.
- No criterion is `not-verifiable`. See `plan/current/verification-report.md`.

## Search evidence

No report names a missing program.

## Docs edit pass

- Changed docs: `docs/adr/0030-park-rest-api.md`, `docs/decisions-index.md`, `docs/architecture-overview.md`, and two orchestrator references.
- Cycles: 1. `prose-check.mjs check` exits 0.
