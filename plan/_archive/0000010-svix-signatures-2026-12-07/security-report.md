# Security Report - svix-lab

**Skill:** validate-and-accept
**Feature:** 0000010-svix-signatures
**Version:** 0.11.0

> The review is advisory and makes no code changes.

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** svix-lab
**Review Scope:** code review of the diff against `origin/main`

The change adds a capture server and 10 signature experiments, with their facts and 15 quiz questions. No finding.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| None | - | - | - | No finding. | - | - |

## Areas checked

- Secrets: experiments keep secrets and keys in memory, and compare booleans. A scan of the lab output found no secret, key, or token.
- Network: the capture server listens on a random port for one test, then closes.
- Dependencies: `svix-lab` now declares `svix` 2.11.2, already in the repo. `npm audit` reports 0 vulnerabilities.
- Leaks: a scan of the diff found no value from `.env.local`.

## Risk register cross-check

| Risk | Status |
|------|--------|
| R-001 a delivery arrives late | mitigated: `waitFor` polls for 15 s, and the suite took 1.4 s |
| R-002 a secret leaks into a failure | mitigated: assertions compare booleans |
| R-003 the CLI hangs | mitigated: `svixCli` stops after 30 s |
