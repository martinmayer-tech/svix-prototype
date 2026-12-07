# Security Report - tests

**Skill:** validate-and-accept
**Feature:** 0000008-e2e-and-mac-run
**Version:** 0.9.0

> The review is advisory and makes no code changes.

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** tests
**Review Scope:** code review of the diff against `origin/main`

The change adds one browser test for the whole partner journey, a trace check through the OpenObserve search API, and a Mac run guide. No finding.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| None | - | - | - | No finding. | - | - |

## Areas checked

- Secrets: the test makes a random password, Basic credential, and run id. A scan of the diff found no value from `.env.local`.
- Logging: the trace helper sends the auth header and reports the status code only on failure.
- Cleanup: the test stops each service and deletes its Svix application after the run.
- Dependencies: no new package. `npm audit` reports 0 vulnerabilities.

## Risk register cross-check

| Risk | Status |
|------|--------|
| R-001 the trace search flakes | mitigated: the test polls for up to 60 s |
| R-002 the journey runs long | mitigated: it took 8.5 s |
| R-003 the Mac guide drifts | accepted: the guide names npm scripts, and its manifest flags changes to tests, deploy, and package.json |
