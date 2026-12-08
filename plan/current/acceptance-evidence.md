# Acceptance evidence - 0000012-svix-routing

## Checks

| Check | Result |
|-------|--------|
| Semantic coverage | 5 criteria in 5 requirements. Tests name each requirement or experiment. |
| Lint | Not configured. `tsc --noEmit` covers types. |
| Typecheck | `tsc --noEmit` exits 0. |
| Test | 80 of 80 pass in a clean clone. 51 experiments, 3 stack tests, and 4 browser tests pass live. `baseline-failures.mjs check` exits 0. |
| Build | Not applicable. Node.js runs the TypeScript files. |
| Archetype gates | None installed. Exit 0. |
| Consistency, docs, prose, and backlog checks | All exit 0. `check-pr-into-main` passes. |
| Self-correction cycles | 1. The knowledge file first cited E-002 for a tags fact that E-002 does not prove. |

## Security

- No finding.

## Execution

- All 51 experiments ran live against Svix 1.105.0.
- No criterion is `not-verifiable`.

## Search evidence

No report names a missing program.

## Docs edit pass

- Changed docs: `src/svix-lab/docs/knowledge/routing.md`, the knowledge index, `src/svix-lab/component.yml`, `docs/architecture-overview.md`, `docs/decisions-index.md`, and ADR-0015.
- Cycles: 1. `prose-check.mjs check` exits 0.
