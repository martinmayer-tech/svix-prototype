---
title: "ADR 0009: Related resources, order steps, and one event per change"
summary: "core-api adds categories, customers, and orders on a generic in-memory collection, with link checks, order status steps, and one event per change on the existing topic."
status: "accepted"
component: "core-api"
version: "0.8.0"
---
# ADR-0009 - Related resources, order steps, and one event per change

**Skill:** plan
**Feature:** 0000007-full-crud-api
**Component:** core-api
**Decided by:** agent
**Date:** 2026-12-07

## Context

The north star asks for a complex CRUD API that partners would use. `core-api` serves products only.

## Decision

- Three new resources: categories, customers, and orders, on one generic in-memory collection with filtered cursor paging.
- Products gain an optional `categoryId`. The change is additive, so the agent decides it. A migration proposal records it.
- Order lines copy the product price at create, so a later price change or delete leaves the order intact.
- Order status moves through an explicit step table. A status call replaces `PATCH` and delete for orders.
- One event per change, with ids only in deleted events to keep personal data out of webhooks.
- All events stay on `core-api.product-events`. A rename would move live data, so the name stays and the docs explain it.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Separate topic per resource | Clear names | More topics and consumers to run | One ordered topic keyed by id meets the need |
| Rename the topic to core-api.events | Accurate name | Moves live data, which needs human approval | The gain is a name only |
| Orders link to live product prices | Less data | A price change rewrites past orders | Copied prices keep orders stable |
| PATCH for order status | One verb | Hides the step rules in a generic update | A status call states the intent |

## Affected Components

| Component | Impact |
|-----------|--------|
| core-api | API growth |

## Consequences

**Positive:**
- Partners get a realistic API with related records and a webhook for each change.

**Negative:**
- The topic name no longer matches its content.

**Risks:**
- More event types for each partner to filter.

## Related ADRs

- ADR-0003 - related-to
- ADR-0005 - related-to
- ADR-0008 - related-to

## Supersedes

- None

## Superseded By

- None
