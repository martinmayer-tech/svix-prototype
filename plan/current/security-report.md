# Security Report - svix-lab

**Skill:** validate-and-accept
**Feature:** 0000009-svix-lab
**Version:** 0.10.0

> The review is advisory and makes no code changes.

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** svix-lab
**Review Scope:** code review of the diff against `origin/main`

The change adds the Svix lab with 18 live experiments, a cited knowledge base, and 26 quiz questions. No finding.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| None | - | - | - | No finding. | - | - |

## Areas checked

- Secrets: the harness signs tokens in memory. A scan of the lab output found no JWT, and a scan of the diff found no value from `.env.local`.
- CI: the lab step mounts the Docker socket into a `node:22` container, which grants Docker control to that job. The job already starts the stack with Docker, so the reach does not grow.
- Cleanup: each experiment deletes its apps, in both orgs it touches.
- Dependencies: no new package. `npm audit` reports 0 vulnerabilities.

## Risk register cross-check

| Risk | Status |
|------|--------|
| R-001 an experiment leaves apps behind | mitigated: `tempApp` deletes in `t.after` |
| R-002 a token leaks into a log | mitigated: no JWT in the lab output |
| R-003 the leeway test flakes | mitigated: tests sit 60 s clear of the edge |
