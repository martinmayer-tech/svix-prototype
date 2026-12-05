# Acceptance evidence - 0000001-ravintio-north-star

## Checks

| Check | Result |
|-------|--------|
| Semantic coverage | 25 criteria across 10 requirements. Each requirement has a test named by its id. |
| Lint | `node --check` passes on every pack `.mjs` file. `bash -n` passes on setup and the git hooks. |
| Typecheck | Not applicable. The pack is plain JavaScript. |
| Test | 69 of 69 pass in a clean clone. The baseline check exits 0. |
| Build | Not applicable. Setup in a fresh clone passes `--doctor`. |
| Archetype gates | None installed. Exit 0. |
| Consistency, docs, and version checks | All exit 0. The version is 0.1.0. |
| Self-correction cycles | 0 in P3. 4 in P4, each logged as `Rework:` or `Resolved:`. |
| Suite after ship fixes | 83 of 83 pass. |

## Security

- No critical or high finding.
- One medium finding, S-001: `merge-guard.mjs:65` checks the command shape, not CI state. The squash-only ruleset on `main` covers it.
- Five low findings and two informational findings. S-008 covers the ADR-0011 footer caveat. See `plan/current/security-report.md`.

## Execution

- 20 criteria verified by a run of hooks, scripts, and setup in temp repos.
- 5 criteria rest on skill text only. They describe agent behaviour.
- No criterion is `not-verifiable`. See `plan/current/verification-report.md`.

## Search evidence

No program was missing. No claim relies on a missing tool.

## Docs edit pass

- Changed docs: `README.md`, `docs/architecture-overview.md`, `getting-started.md`, `pipeline-reference.md`, and `workflows/feature-pipeline.md`.
- 11 edits in 1 cycle. The final `prose-check` exit code is 0.
