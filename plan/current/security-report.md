# Security Report - telemetry

**Skill:** validate-and-accept
**Feature:** 0000002-observability
**Version:** 0.3.0

> The review is advisory and makes no code changes.

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** telemetry
**Review Scope:** code review of the diff against `origin/main`

The change adds a local telemetry backend with a random login. No finding.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| None | - | - | - | No finding. | - | - |

## Areas checked

- Credentials: `stack-env.mjs` makes a random 36-character password. It writes it to `.env.local` with mode 600, and git ignores the file.
- Leaks: a scan of the test output and the live log found no password. No commit holds `.env.local`.
- Exposure: OpenObserve binds to `127.0.0.1:5080` only.
- Export: the exporters send to the configured endpoint only. With no backend, `core-api` still serves requests.
- Dependencies: OpenTelemetry JS 0.302.0 and `@fastify/otel` 1.0.2. `npm audit` reports 0 vulnerabilities.
- Image: `openobserve/openobserve:v1.2.0`, a pinned tag.

## Risk register cross-check

| Risk | Status |
|------|--------|
| R-001 the password leaks | mitigated: mode 600, `.gitignore`, and a test of the output |
| R-002 the ESM hook misses Fastify | mitigated: a test checks the route span |
| R-003 a down backend slows services | mitigated: a test runs `core-api` with no backend |
