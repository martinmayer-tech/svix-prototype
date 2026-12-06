# Acceptance evidence - 0000030-post-squash-script

## Checks

| Check | Result |
|-------|--------|
| Semantic coverage | 5 criteria in 3 requirements. Tests name each requirement. |
| Lint | `node --check` passes on both scripts. |
| Typecheck | Not applicable. |
| Test | 128 of 128 pass in a clean clone. `baseline-failures.mjs check` exits 0. |
| Build | Not applicable. |
| Archetype gates | None installed. Exit 0. |
| Consistency, docs, prose, and backlog checks | All exit 0. |
| Local copy diff | Only `.ravintio-manifest` differs. |
| Self-correction cycles | 1. The docs ship check found an in-place edit of the accepted ADR-0024. |

## Security

- One low finding, accepted. `RAVINTIO_GH` names the program the scripts run.

## Execution

- `ci-wait.mjs` ran live against the PR 16 head, in both modes.
- `post-squash.mjs` runs live on this feature's records after the squash.
- No criterion is `not-verifiable`. See `plan/current/verification-report.md`.

## Search evidence

No report names a missing program.

## Docs edit pass

- Changed docs: `docs/adr/0025-post-squash-scripts.md`, `docs/adr/0024-ci-pack-tests.md`, `docs/decisions-index.md`, `docs/architecture-overview.md`, `ravintio-north-star/pipeline-reference.md`.
- Cycles: 1. `prose-check.mjs check` exits 0.
