# Security Report - partner-receiver

**Skill:** validate-and-accept
**Feature:** 0000004-partner-receiver
**Version:** 0.5.0

> The review is advisory and makes no code changes.

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** partner-receiver
**Review Scope:** code review of the diff against `origin/main`

The change adds partner webhook receivers with layered checks. No finding.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| None | - | - | - | No finding. | - | - |

## Areas checked

- Auth: each auth option compares SHA-256 digests with `timingSafeEqual`, so length and content do not leak through timing.
- Signature: the SDK checks the raw body and the timestamp window. A changed body fails.
- Order: auth runs before the signature, so an unauthorised caller learns nothing about the secret.
- Errors: a refusal returns a problem body with no reason for 401. Logs hold the reason and the `svix-id`, never a secret.
- Exposure: the receiver binds to `127.0.0.1` by default. Only the stack test sets `HOST=0.0.0.0`.
- Secrets: tests make random secrets at run time. No secret lands in git. Svix marks the `Authorization` endpoint header sensitive.
- Dependencies: no new package. `npm audit` reports 0 vulnerabilities.

## Risk register cross-check

| Risk | Status |
|------|--------|
| R-001 body parsing breaks signatures | mitigated: the route keeps the raw string, and a test signs real bytes |
| R-002 timing leak on auth | mitigated: digest compare with `timingSafeEqual` |
| R-003 test receivers on 0.0.0.0 | accepted: test only |
