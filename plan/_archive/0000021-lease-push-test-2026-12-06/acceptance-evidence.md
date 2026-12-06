# Acceptance evidence - 0000021-lease-push-test

## Checks

| Check | Result |
|-------|--------|
| Semantic coverage | 4 criteria in 2 requirements. Three tests name REQ-001 and one names REQ-002. |
| Lint | `node --check` passes on the new script. |
| Typecheck | Not applicable. |
| Test | 112 of 112 pass in a clean clone. `baseline-failures.mjs check` exits 0. |
| Build | Not applicable. |
| Archetype gates | None installed. Exit 0. |
| Consistency, docs, prose, and backlog checks | All exit 0. |
| Local copy diff | Only `.ravintio-manifest` differs. |
| Self-correction cycles | 0. |

## Security

- No critical or high finding.
- One low finding, accepted: the script force-pushes the branch it names, with a lease.

## Execution

- Both push paths and the refusal ran against temp bare remotes.
- No criterion is `not-verifiable`. See `plan/current/verification-report.md`.

## Search evidence

No report names a missing program.

## Docs edit pass

- Changed docs: `docs/adr/0021-branch-reset-script.md`, `docs/decisions-index.md`, `docs/architecture-overview.md`.
- Cycles: 1. `prose-check.mjs check` exits 0.
