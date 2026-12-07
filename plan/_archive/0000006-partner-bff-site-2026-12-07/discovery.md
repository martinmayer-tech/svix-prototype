---
title: "Discovery - 0000006-partner-bff-site"
summary: "Raw discovery-pass findings: what the orchestrator knew before the self-check began."
---
# Discovery - 0000006-partner-bff-site

> Created at the start of discovery (P0), before the first self-check answer, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the audit trail in `build-log.md`.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/ holds five runs` |
| Git pre-flight | `Branch ccr-fecc8ded-5vh61h on origin/main f465bcb plus the PR 33 records.` |
| Skills inbox | `empty` |
| Track | `standard` |

## Mode Findings

### Standard iterative

- Repo instructions: None.
- Version baseline: `0.6.0` from `product.yml`.
- Backlog: empty.
- Baseline: 42 tests, 0 failures in a clean clone.

## Pack findings that bear on this run

- The receiver lists stored webhooks at `GET /v1/webhooks`, newest first. Each item holds `svixId`, `eventType`, `receivedAt`, and the full payload envelope.
- Each payload envelope holds `id`, `type`, `occurredAt`, and `data`. Created and updated events carry the whole product. Deleted events carry the id and the sku only.
- Svix does not promise delivery order. A retried older event can land after a newer one.
- An endpoint filter limits the event types that a partner receives. A partner that skips updates keeps an old copy of a product.
- `core-api` serves `GET /v1/products/{id}` and returns 404 with a problem body for an unknown id.
- No Playwright MCP server is on this session. Scripted Playwright tests stand in, as in 0000005.
