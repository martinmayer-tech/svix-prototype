# Verification Report - 0000006-partner-bff-site

## What ran

- A clean clone ran `npm ci`, `npm run typecheck`, and `npm test`: 54 tests, 54 pass, 0 fail.
- `baseline-failures.mjs check` exits 0.
- `npm run test:stack` passed on the live stack: 2 tests, 2 pass.
- `npm run test:e2e` passed 3 browser tests on the host, and in the `mcr.microsoft.com/playwright:v1.63.0-noble` image on the host network.
- OpenObserve holds 78 traces that span `partner-bff` and a receiver, and 15 that span `partner-bff` and `core-api`.

## Results

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 Feed | Test | verified | The feed lists created, updated, and deleted webhooks newest first, with summaries and changed fields. The summary counts by type. A stopped or slow receiver gives 502 with a problem body |
| REQ-002 AC-2 Mirror | Test | verified | An older create that lands after an update does not win. A deleted product drops out. Products sort by sku. 100 webhooks answer in under 300 ms |
| REQ-002 AC-3 Sync | Test | verified | The fake core API gives `in-sync`, `different`, and `missing`. No core API gives `unknown` |
| REQ-003 AC-4 Site | Test and live run | verified | The BFF serves the three site files with the CSP. The page has one script module and no inline handler. A dead receiver shows the alert in Chromium |
| REQ-004 AC-5 E2E | Live run | verified | Partner A showed the new price in sync, then dropped the product. Partner B showed the old price as different, then missing. Markup in the name stayed text. Axe found no serious issue |

## Notes

- CI job `stack-tests` runs the stack tests and all browser tests on each PR.
- The brief's AC-3 sits under REQ-002 and its AC-4 under REQ-003.
- The Playwright MCP server is not available in this session. Scripted `@playwright/test` runs stand in, as ADR-0008 records.
