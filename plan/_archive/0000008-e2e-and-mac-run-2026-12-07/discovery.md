---
title: "Discovery - 0000008-e2e-and-mac-run"
summary: "Raw discovery-pass findings: what the orchestrator knew before the self-check began."
---
# Discovery - 0000008-e2e-and-mac-run

> Created at the start of discovery (P0), before the first self-check answer, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the audit trail in `build-log.md`.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/ holds seven runs` |
| Git pre-flight | `Branch ccr-fecc8ded-5vh61h on origin/main plus the PR 35 records.` |
| Skills inbox | `empty` |
| Track | `standard` |

## Mode Findings

### Standard iterative

- Repo instructions: None.
- Version baseline: `0.8.0` from `product.yml`.
- Backlog: empty.
- Baseline: 71 tests, 0 failures in a clean clone.

## Pack findings that bear on this run

- `tests/e2e/portal.spec.ts` registers a bearer endpoint in the portal and checks one product event at the receiver. It never opens a partner site.
- `tests/e2e/partner-site.spec.ts` registers endpoints through the Svix SDK, not the portal.
- No test drives the portal, the API, the receiver, and the partner site in one journey.
- No test checks that OpenObserve holds traces from each service. A person checked that by hand in 0000006.
- The Basic auth option has unit and system tests only. No browser test picks it.
- The Playwright MCP server is not available in the cloud session. Scripted Playwright tests stand in (ADR-0007, ADR-0008).
- The north star says that what cannot run in the cloud gets tested afterwards on the Mac. No guide lists those checks.
