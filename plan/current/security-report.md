# Security Report - partner-bff

**Skill:** validate-and-accept
**Feature:** 0000006-partner-bff-site
**Version:** 0.7.0

> The review is advisory and makes no code changes.

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** partner-bff
**Review Scope:** code review of the diff against `origin/main`

The change adds a partner BFF and a static partner site. No finding.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| None | - | - | - | No finding. | - | - |

## Areas checked

- XSS: the script builds every element with `textContent`. A test greps the script for markup sinks, and the browser test puts an `img` tag with `onerror` in a product name. No dialog fired and no `img` rendered.
- CSP: `default-src 'none'`, with scripts, styles, and fetch calls from the BFF only. No inline script and no inline handler.
- Exposure: the BFF binds to `127.0.0.1` by default and has no sign-in. ADR-0008 limits the site to the partner's own network.
- Upstreams: each call has a 2 s limit. A failure returns a fixed message, never the upstream error text.
- Data: the BFF stores nothing and reads only its own partner's receiver.
- Dependencies: no new third-party package. `npm audit` reports 0 vulnerabilities.
- Secrets: the BFF holds none. A scan of tracked files found no value from `.env.local`.

## Risk register cross-check

| Risk | Status |
|------|--------|
| R-001 webhook text runs as markup | mitigated: `textContent` only, a strict CSP, and a live test with markup in a name |
| R-002 out-of-order delivery | mitigated: event time order, and a test delivers out of order |
| R-003 slow sync calls | mitigated: parallel calls with a 2 s limit, and 100 webhooks answer in under 300 ms |
