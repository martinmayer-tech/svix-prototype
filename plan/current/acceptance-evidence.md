# Acceptance evidence - 0000009-svix-lab

## Checks

| Check | Result |
|-------|--------|
| Semantic coverage | 6 criteria in 6 requirements. Tests name each requirement or experiment. |
| Lint | Not configured. `tsc --noEmit` covers types. |
| Typecheck | `tsc --noEmit` exits 0. |
| Test | 78 of 78 pass in a clean clone. 18 experiments, 3 stack tests, and 4 browser tests pass live. `baseline-failures.mjs check` exits 0. |
| Build | Not applicable. Node.js runs the TypeScript files. |
| Archetype gates | None installed. Exit 0. |
| Consistency, docs, prose, and backlog checks | All exit 0. `check-pr-into-main` passes. |
| Self-correction cycles | 2. E-014 held a wrong hypothesis, and two CLI experiments lacked the env file. |

## Security

- No finding.

## Execution

- All 18 experiments ran live against Svix 1.105.0.
- No criterion is `not-verifiable`.

## Search evidence

No report names a missing program.

## Docs edit pass

- Changed docs: `src/svix-lab/component.yml`, `src/svix-lab/docs/lab-guide.md`, the knowledge base, `README.md`, `docs/architecture-overview.md`, `docs/mac-run-guide.md`, `docs/decisions-index.md`, ADR-0011, and ADR-0012.
- Cycles: 1. `prose-check.mjs check` exits 0.
