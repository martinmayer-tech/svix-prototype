# Acceptance evidence - 0000010-svix-signatures

## Checks

| Check | Result |
|-------|--------|
| Semantic coverage | 6 criteria in 6 requirements. Tests name each requirement or experiment. |
| Lint | Not configured. `tsc --noEmit` covers types. |
| Typecheck | `tsc --noEmit` exits 0. |
| Test | 79 of 79 pass in a clean clone. 28 experiments, 3 stack tests, and 4 browser tests pass live. `baseline-failures.mjs check` exits 0. |
| Build | Not applicable. Node.js runs the TypeScript files. |
| Archetype gates | None installed. Exit 0. |
| Consistency, docs, prose, and backlog checks | All exit 0. `check-pr-into-main` passes. |
| Self-correction cycles | 2. Two hypotheses were wrong: the rotate status and the SDK return value. |

## Security

- No finding.

## Execution

- All 28 experiments ran live against Svix 1.105.0.
- No criterion is `not-verifiable`.

## Search evidence

No report names a missing program.

## Docs edit pass

- Changed docs: `src/svix-lab/docs/knowledge/signatures.md`, the knowledge index, `src/svix-lab/docs/lab-guide.md`, `src/svix-lab/component.yml`, `docs/architecture-overview.md`, `docs/decisions-index.md`, and ADR-0013.
- Cycles: 1. `prose-check.mjs check` exits 0.
