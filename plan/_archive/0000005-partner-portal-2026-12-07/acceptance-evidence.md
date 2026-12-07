# Acceptance evidence - 0000005-partner-portal

## Checks

| Check | Result |
|-------|--------|
| Semantic coverage | 4 criteria in 4 requirements. Tests name each requirement. |
| Lint | Not configured. `tsc --noEmit` covers types. |
| Typecheck | `tsc --noEmit` exits 0. |
| Test | 42 of 42 pass in a clean clone. Both stack tests and the browser test pass live. `baseline-failures.mjs check` exits 0. |
| Build | Not applicable. Node.js runs the TypeScript files. |
| Archetype gates | None installed. Exit 0. |
| Consistency, docs, prose, and backlog checks | All exit 0. `check-pr-into-main` passes. |
| Self-correction cycles | 1. U1 left out the server entry, so U3 added it with a settings test. 2. The browser `required` check blocked the empty form, so the test fills the URL first. 3. A second `playwright-core` broke the types, so an override pins it. |

## Security

- No finding.

## Execution

- Svix delivered live to a receiver that a partner registered through the portal in Chromium.
- No criterion is `not-verifiable`. See `plan/current/verification-report.md`.

## Search evidence

No report names a missing program.

## Docs edit pass

- Changed docs: `src/partner-portal/component.yml`, `src/partner-portal/docs/portal-guide.md`, `docs/architecture-overview.md`, `docs/decisions-index.md`, `README.md`, and ADR-0007.
- Cycles: 1. `prose-check.mjs check` exits 0.
