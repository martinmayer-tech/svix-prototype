# Execution Plan - core-api

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000007-full-crud-api
**Version:** 0.8.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| None | plan | No inbox skill applies |

## Functional Requirements Directory

Each file follows the [Requirement Template](../../ravintio-north-star/templates/requirement.template.md).

| File | Requirement |
|------|------------|
| [req-001-categories-customers.md](requirements/req-001-categories-customers.md) | Categories and customers |
| [req-002-links.md](requirements/req-002-links.md) | Links between resources |
| [req-003-orders.md](requirements/req-003-orders.md) | Orders and status steps |
| [req-004-lists.md](requirements/req-004-lists.md) | Paging and filters |
| [req-005-events.md](requirements/req-005-events.md) | One event per change |
| [req-006-live-orders.md](requirements/req-006-live-orders.md) | Order events live |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Latency | List call with 1000 orders, in process | Under 100 ms | `src/core-api/tests/system/lists.test.ts` |
| NFR-002 | Errors | Error responses with problem details | All | `src/core-api/tests/system/*.test.ts` |

## API Summary

New: `/v1/categories`, `/v1/customers`, `/v1/orders`, and `POST /v1/orders/{id}/status`, each with problem details. Products gain `categoryId` and list filters. Eight new event types under `webhooks`.

## Data Model Summary

`core-api` owns categories, customers, and orders in memory. Products gain an optional `categoryId`. The migration proposal records it.

## Component Interactions

```mermaid
flowchart LR
    C[Category] -->|0..n| P[Product]
    U[Customer] -->|0..n| O[Order]
    O -->|1..50 lines| P
    API[core-api] -->|one event per change| K[(Kafka)]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Resources | new `src/core-api/tests/system/categories.test.ts`, `customers.test.ts` | U1-categories, U2-customers |
| Orders | new `src/core-api/tests/system/orders.test.ts` | U3-orders |
| Events and BFF | `src/core-api/tests/system/events.test.ts`, `src/partner-bff/tests/system/feed.test.ts` | U4-downstream |
| Live | `tests/stack/orders.test.ts`, `tests/e2e/partner-site.spec.ts` | U5-live |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `src/core-api/src/products/store.ts` | 99171dc | U1-categories |
| `src/core-api/src/events/schemas.ts` | 99171dc | U1-categories |
| `src/partner-bff/src/feed.ts` | 99171dc | U4-downstream |

## Concurrency plan

The run speed is `standard`, so one agent runs the units in order.

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1-categories | none | `src/core-api/` | 1 | Standard speed runs one unit at a time | none |
| U2-customers | U1-categories | `src/core-api/` | 2 | Needs the collection | none |
| U3-orders | U2-customers | `src/core-api/` | 3 | Needs customers and products | none |
| U4-downstream | U3-orders | `src/partner-bff/`, `src/partner-site/`, `src/event-relay/`, `src/partner-receiver/`, `package-lock.json` | 4 | Needs every event type | `package-lock.json` |
| U5-live | U4-downstream | `tests/` | 5 | Needs the downstream readers | none |
| U6-docs | U5-live | `src/core-api/docs/`, `src/core-api/component.yml`, `docs/`, `README.md` | 6 | Docs describe the finished change | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | One currency per order is enough | A later feature adds conversion |

## Open Questions

None. ADR-0009 settles the choices.
