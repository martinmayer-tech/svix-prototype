---
title: "Discovery - 0000007-full-crud-api"
summary: "Raw discovery-pass findings: what the orchestrator knew before the self-check began."
---
# Discovery - 0000007-full-crud-api

> Created at the start of discovery (P0), before the first self-check answer, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the audit trail in `build-log.md`.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/ holds six runs` |
| Git pre-flight | `Branch ccr-fecc8ded-5vh61h on origin/main 99171dc plus the PR 34 records.` |
| Skills inbox | `empty` |
| Track | `standard` |

## Mode Findings

### Standard iterative

- Repo instructions: None.
- Version baseline: `0.7.0` from `product.yml`.
- Backlog: empty.
- Baseline: 54 tests, 0 failures in a clean clone.

## Pack findings that bear on this run

- `core-api` serves products only. Lists page with an opaque cursor over creation order.
- The relay, the receiver, and the portal read every event type from `@svix-prototype/core-api/events`. A new event type reaches them with no code change.
- The partner BFF counts and mirrors the three product types only. A partner with no filter would also get the new types.
- All events share the Kafka topic `core-api.product-events`. Each record key is the entity id, so Kafka keeps the order for one entity.
- The `core-api` data contract records products only. A new optional `categoryId` on products is an additive contract change.
