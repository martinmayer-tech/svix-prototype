# Security Report - core-api

**Skill:** validate-and-accept
**Feature:** 0000001-core-api-skeleton
**Version:** 0.2.0

> The review is advisory and makes no code changes.

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** core-api
**Review Scope:** code review of the diff against `origin/main`

The change adds a local HTTP service with fake data and no auth. No finding.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| None | - | - | - | No finding. | - | - |

## Areas checked

- Input: JSON Schema checks each body and query, and refuses unknown fields.
- Errors: a 500 response hides the error message.
- Exposure: the server binds to `127.0.0.1` unless `HOST` says otherwise.
- Auth: none by design in this slice. The brief defers it.
- Dependencies: `fastify` and `@fastify/swagger`. `npm install` reported 0 vulnerabilities.
- Credentials: none.

## Risk register cross-check

| Risk | Status |
|------|--------|
| R-001 the spec drifts from the routes | mitigated: the spec test checks each route |
| R-002 type stripping refuses a TypeScript feature | mitigated: `erasableSyntaxOnly` in `tsconfig.json` |
