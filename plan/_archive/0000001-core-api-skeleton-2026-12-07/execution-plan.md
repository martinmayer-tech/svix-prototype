# Execution Plan - core-api

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000001-core-api-skeleton
**Version:** 0.2.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| None | plan | No inbox skill applies |

## Functional Requirements Directory

Each file follows the [Requirement Template](../../ravintio-north-star/templates/requirement.template.md).

| File | Requirement |
|------|------------|
| [req-001-products-crud.md](requirements/req-001-products-crud.md) | Products CRUD |
| [req-002-openapi.md](requirements/req-002-openapi.md) | OpenAPI spec |
| [req-003-errors-paging.md](requirements/req-003-errors-paging.md) | Problem details and paging |
| [req-004-test-harness.md](requirements/req-004-test-harness.md) | System test harness and CI |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Contract | Every route in the spec | 100% of routes | `tests/system/openapi.test.ts` |
| NFR-002 | Speed | Test suite time | Under 30 seconds | `npm test` |

## API Summary

`core-api` serves `/v1/products` CRUD, `/openapi.json`, and `/health`. See REQ-001 to REQ-003.

## Data Model Summary

`core-api` holds products in a `Map` keyed by id. See `src/core-api/docs/data-contract.md`.

## Component Interactions

```mermaid
flowchart LR
    T[System tests] -->|HTTP| A[core-api Fastify]
    A --> S[In-memory store]
    A --> O[/openapi.json/]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Products CRUD | new `tests/system/products.test.ts` | U1-crud |
| Spec | new `tests/system/openapi.test.ts` | U2-spec |
| Errors and paging | new tests in `products.test.ts` | U3-errors |
| Harness | CI job `app-tests` | U4-harness |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `product.yml` | b9dc7c8 | U4-harness |
| `.github/workflows/ravintio.yml` | b9dc7c8 | U4-harness |
| `docs/architecture-overview.md` | b9dc7c8 | U5-docs |

## Concurrency plan

The run speed is `standard`, so one agent runs the units in order.

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1-crud | none | `src/core-api/`, `package.json`, `package-lock.json`, `tsconfig.json` | 1 | Standard speed runs one unit at a time | `src/core-api/` |
| U2-spec | U1-crud | `src/core-api/` | 2 | Shares the app | `src/core-api/src/app.ts` |
| U3-errors | U2-spec | `src/core-api/` | 3 | Shares the routes | `src/core-api/src/products/` |
| U4-harness | U3-errors | `package.json`, `.github/workflows/ravintio.yml`, `product.yml` | 4 | Needs the tests | `package.json` |
| U5-docs | U4-harness | `src/core-api/component.yml`, `src/core-api/docs/`, `docs/` | 5 | Docs describe the finished change | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Node.js 22 type stripping runs the service code | The service adds a `tsc` build step |

## Open Questions

None. ADR-0003 settles the choices.
