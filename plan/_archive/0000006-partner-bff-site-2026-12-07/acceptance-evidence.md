# Acceptance evidence - 0000006-partner-bff-site

## Checks

| Check | Result |
|-------|--------|
| Semantic coverage | 5 criteria in 4 requirements. Tests name each requirement. |
| Lint | Not configured. `tsc --noEmit` covers types. |
| Typecheck | `tsc --noEmit` exits 0. |
| Test | 54 of 54 pass in a clean clone. Both stack tests and 3 browser tests pass live. `baseline-failures.mjs check` exits 0. |
| Build | Not applicable. Node.js runs the TypeScript files. |
| Archetype gates | None installed. Exit 0. |
| Consistency, docs, prose, and backlog checks | All exit 0. `check-pr-into-main` passes. |
| Self-correction cycles | 1. Axe refuses pages from `browser.newPage()`, so the test opens one context per partner. 2. A `git checkout` reverted the reserved ADR counter, so the agent set it back to 0009. |

## Security

- No finding.

## Execution

- Svix delivered live to two partner receivers with different filters, and each site showed the state its filter allows.
- No criterion is `not-verifiable`. See `plan/current/verification-report.md`.

## Search evidence

No report names a missing program.

## Docs edit pass

- Changed docs: `src/partner-bff/component.yml`, `src/partner-bff/docs/bff-guide.md`, `src/partner-site/component.yml`, `src/partner-site/docs/site-guide.md`, `docs/architecture-overview.md`, `docs/decisions-index.md`, `README.md`, and ADR-0008.
- Cycles: 1. `prose-check.mjs check` exits 0.
