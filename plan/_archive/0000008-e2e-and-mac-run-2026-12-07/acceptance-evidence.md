# Acceptance evidence - 0000008-e2e-and-mac-run

## Checks

| Check | Result |
|-------|--------|
| Semantic coverage | 5 criteria in 5 requirements. Tests name each requirement. |
| Lint | Not configured. `tsc --noEmit` covers types. |
| Typecheck | `tsc --noEmit` exits 0. |
| Test | 71 of 71 pass in a clean clone. 3 stack tests and 4 browser tests pass live. `baseline-failures.mjs check` exits 0. |
| Build | Not applicable. Node.js runs the TypeScript files. |
| Archetype gates | None installed. Exit 0. |
| Consistency, docs, prose, and backlog checks | All exit 0. `check-pr-into-main` passes. |
| Self-correction cycles | None. Each unit passed on its first green run. |

## Security

- No finding.

## Execution

- The journey ran live from portal sign-in to the partner site, with traces from six services.
- The Mac checks wait for the human's local run. See `docs/mac-run-guide.md`.

## Search evidence

No report names a missing program.

## Docs edit pass

- Changed docs: `docs/mac-run-guide.md` with its manifest, `docs/manifest/README.md`, `README.md`, `docs/architecture-overview.md`, `docs/decisions-index.md`, and ADR-0010.
- Cycles: 1. `prose-check.mjs check` exits 0.
