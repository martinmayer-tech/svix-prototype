# Acceptance evidence - 0000020-run-metrics

## Checks

| Check | Result |
|-------|--------|
| Semantic coverage | 4 criteria in 2 requirements. Three tests name each requirement. |
| Lint | `node --check` passes on both changed scripts. |
| Typecheck | Not applicable. |
| Test | 108 of 108 pass in a clean clone. `baseline-failures.mjs check` exits 0. |
| Build | Not applicable. |
| Archetype gates | None installed. Exit 0. |
| Consistency, docs, prose, and backlog checks | All exit 0. |
| Local copy diff | Only `.ravintio-manifest` differs. |
| Self-correction cycles | 1. Step 5 named `merged_at`, which trips `merge-guard`. It now names `closed_at`. |

## Security

- No finding.

## Execution

- The PR 9 log copy closed at its real time. P4 reads 2 minutes, and the build-log check passes.
- This run's rework counts under `code | inline`.
- No criterion is `not-verifiable`. See `plan/current/verification-report.md`.

## Search evidence

No report names a missing program.

## Docs edit pass

- Changed docs: `docs/adr/0020-run-metrics.md`, `docs/decisions-index.md`, `docs/architecture-overview.md`.
- Cycles: 1. `prose-check.mjs check` exits 0.
