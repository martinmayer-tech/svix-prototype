# Security Report - partner-portal

**Skill:** validate-and-accept
**Feature:** 0000005-partner-portal
**Version:** 0.6.0

> The review is advisory and makes no code changes.

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** partner-portal
**Review Scope:** code review of the diff against `origin/main`

The change adds a server-rendered partner portal over the Svix API. No finding.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| None | - | - | - | No finding. | - | - |

## Areas checked

- Sessions: an HMAC-signed cookie holds the partner id and expiry. The check compares digests with `timingSafeEqual`.
- CSRF: every form carries a token bound to the session or the pre-session. A POST without it gets 403.
- XSS: the `html` template escapes every value. The CSP sets `default-src 'none'` and allows no script.
- Isolation: every Svix call names the signed-in partner's application uid. A foreign endpoint id gets 404.
- Credentials: Svix stores the auth header as a sensitive header. The portal never renders it. Logs hold the auth option only.
- Sign-in: an unknown partner compares against a fixed string, so timing does not reveal partner ids.
- Exposure: the portal binds to `127.0.0.1` by default. Cookies omit `Secure` because the prototype serves plain HTTP. The guide says to set it behind TLS.
- Secrets: `stack-env.mjs` writes random passwords and the session key to the git-ignored `.env.local`. A scan of tracked files found none of them.
- Dependencies: `@fastify/cookie`, `@fastify/formbody`, `@playwright/test`, and `@axe-core/playwright`. `npm audit` reports 0 vulnerabilities.

## Risk register cross-check

| Risk | Status |
|------|--------|
| R-001 CSRF or XSS | mitigated: tokens, escaping, CSP, and a test for each |
| R-002 cross-partner access | mitigated: app uid per call, and a test tries it |
| R-003 Playwright drift | mitigated: 1.63.0 pinned, with an override for `playwright-core`, and the matching image passed |
