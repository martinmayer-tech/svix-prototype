# Acceptance evidence - 0000029-ci-pack-tests

## Checks

| Check | Result |
|-------|--------|
| Semantic coverage | 4 criteria in 2 requirements. Tests name each requirement. |
| Lint | YAML parses, with five jobs. |
| Typecheck | Not applicable. |
| Test | 119 of 119 pass in a clean clone. `baseline-failures.mjs check` exits 0. |
| Build | Not applicable. |
| Archetype gates | None installed. Exit 0. |
| Consistency, docs, prose, and backlog checks | All exit 0. |
| Local copy diff | Only `.ravintio-manifest` differs. |
| Self-correction cycles | 1. The docs ship check found the decisions index short of two ADRs. |

## Security

- One low finding, accepted. The job runs PR code with a read-only token.

## Execution

- AC-4 runs live on the PR. Ship reads the `pack-tests` check run before the squash.
- No criterion is `not-verifiable`. See `plan/current/verification-report.md`.

## Search evidence

No report names a missing program.

## Docs edit pass

- Changed docs: `docs/adr/0024-ci-pack-tests.md`, `docs/decisions-index.md`, `docs/architecture-overview.md`, `ravintio-north-star/docs/main-ruleset.md`, `ravintio-north-star/docs/github-settings.md`.
- Cycles: 1. `prose-check.mjs check` exits 0.
