# Acceptance evidence - 0000012-deleted-branch-reset

## Checks

| Check | Result |
|-------|--------|
| Semantic coverage | 3 criteria in 1 requirement. Two tests in `tests/north-star.test.mjs` name the requirement id. |
| Lint | `node --check` passes on the changed test file. |
| Typecheck | Not applicable. |
| Test | 93 of 93 pass in a clean clone. The baseline holds no failures. |
| Build | Not applicable. |
| Archetype gates | None installed. Exit 0. |
| Consistency, docs, prose, and backlog checks | All exit 0. |
| Self-correction cycles | 0. |

## Security

- No critical or high finding.
- One low finding, accepted: the lease push stays for a branch that exists.

## Execution

- The deleted-branch path ran live after PR 6, and the plain push with `-u` restored the branch.
- The lease path rests on the skill text and its test. This host deletes every merged branch.
- No criterion is `not-verifiable`. See `plan/current/verification-report.md`.

## Search evidence

No report names a missing program.

## Docs edit pass

- Changed docs: `docs/adr/0008-session-branches.md`, `docs/adr/0016-deleted-branch-reset.md`, `docs/decisions-index.md`, `docs/architecture-overview.md`.
- Cycles: 1. `prose-check.mjs check` exits 0.
