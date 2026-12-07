# Security Report - svix-lab

**Skill:** validate-and-accept
**Feature:** 0000011-svix-delivery
**Version:** 0.12.0

> The review is advisory and makes no code changes.

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** svix-lab
**Review Scope:** code review of the diff against `origin/main`

The change lets the capture server answer by plan, and adds 11 delivery experiments with their facts and 13 quiz questions. No finding.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| None | - | - | - | No finding. | - | - |

## Areas checked

- Network: the capture server listens on a random port for one test, then clears its timers and closes.
- Cleanup: each experiment deletes its app, which stops the pending retries.
- Dependencies: no new package. `npm audit` reports 0 vulnerabilities.
- Leaks: a scan of the diff and the live output found no value from `.env.local`, no token, and no secret.

## Risk register cross-check

| Risk | Status |
|------|--------|
| R-001 retry timing jitters | mitigated: the windows of 3 to 10 s and 4 to 6 min held |
| R-002 the timeout test slows CI | accepted: one 30 s test, and the lab took 62 s |
| R-003 retries outlive a test | mitigated: `tempApp` deletes the app |
