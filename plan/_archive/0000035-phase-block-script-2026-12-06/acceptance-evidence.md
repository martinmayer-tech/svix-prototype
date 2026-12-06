# Acceptance evidence - 0000035-phase-block-script

## Checks

| Check | Result |
|-------|--------|
| Semantic coverage | 4 criteria in 2 requirements. Tests name each requirement. |
| Lint | `node --check` passes on the new script. |
| Typecheck | Not applicable. |
| Test | 142 of 142 pass in a clean clone. `baseline-failures.mjs check` exits 0. |
| Build | Not applicable. |
| Archetype gates | None installed. Exit 0. |
| Consistency, docs, prose, and backlog checks | All exit 0. `check-pr-into-main` passes. |
| Local copy diff | Only `.ravintio-manifest` differs. |
| Self-correction cycles | 2. The template-row test cut at the wrong line, and the docs ship check wanted the overview. |

## Security

- No finding.

## Execution

- The script closed P2 and opened P3 on this run's log.
- A live `open 4` with P3 open exited 2 and left the log as it was.
- No criterion is `not-verifiable`. See `plan/current/verification-report.md`.

## Search evidence

No report names a missing program.

## Docs edit pass

- Changed docs: `docs/adr/0028-roadmap-open-backlog.md`, `docs/adr/0029-phase-block-script.md`, `docs/decisions-index.md`, `docs/architecture-overview.md`, and three skill files.
- Cycles: 1. `prose-check.mjs check` exits 0.
