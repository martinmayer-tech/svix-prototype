# Verification Report - 0000005-partner-portal

## What ran

- A clean clone ran `npm ci`, `npm run typecheck`, and `npm test`: 42 tests, 42 pass, 0 fail.
- `baseline-failures.mjs check` exits 0.
- `npm run test:stack` passed on the live stack: 2 tests, 2 pass.
- `npm run test:e2e` passed in Chromium on the host, and in the `mcr.microsoft.com/playwright:v1.63.0-noble` image on the host network.
- The axe scan found no serious or critical issue on the sign-in, endpoints, event types, new endpoint, form error, and endpoint pages.

## Results

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 Access | Test | verified | Pages redirect to sign-in. A wrong password gets 401. A POST without the CSRF token gets 403. Cookies are `HttpOnly` and `SameSite=Strict`. The CSP allows no script. Settings refuse a short password |
| REQ-002 AC-2 Endpoints | Test | verified | Each auth option stores its header and `metadata.authMode` in Svix. Bad input re-shows the form with 400. The endpoint page shows the signing secret and the attempts, never the credential. Another partner's id gets 404 on view and delete |
| REQ-003 AC-3 Catalogue | Test | verified | `/event-types` shows each type with its schema. The new endpoint form lists each type |
| REQ-004 AC-5 E2E | Live run | verified | Chromium signed in, added a bearer endpoint, and read the secret. The receiver got the signed `product.created`. The endpoint page showed Succeeded with 204. Delete and sign-out worked |

## Notes

- CI job `stack-tests` runs the stack tests and then the browser test on each PR.
- The brief's AC-3 and AC-4 sit under REQ-002 AC-2: the secret, the attempts, and partner isolation.
- The Playwright MCP server is not available in this session. Scripted `@playwright/test` runs stand in, as ADR-0007 records.
