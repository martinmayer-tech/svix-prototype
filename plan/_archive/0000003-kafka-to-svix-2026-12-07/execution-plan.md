# Execution Plan - event-relay

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000003-kafka-to-svix
**Version:** 0.4.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| None | plan | No inbox skill applies |

## Functional Requirements Directory

Each file follows the [Requirement Template](../../ravintio-north-star/templates/requirement.template.md).

| File | Requirement |
|------|------------|
| [req-001-event-stack.md](requirements/req-001-event-stack.md) | Kafka and Svix stack |
| [req-002-product-events.md](requirements/req-002-product-events.md) | Product events |
| [req-003-svix-relay.md](requirements/req-003-svix-relay.md) | Event relay |
| [req-004-stack-path.md](requirements/req-004-stack-path.md) | Whole-path test |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Latency | API call to Svix message on a warm stack | Under 5 seconds | `tests/stack/path.test.ts` |
| NFR-002 | Idempotency | Duplicate Svix messages after a redelivery | 0 | `src/event-relay/tests/relay.test.ts` |

## API Summary

No new `core-api` route. Events follow the schemas in `src/core-api/src/events/schemas.ts`. The relay calls the Svix event-type, application, and message APIs through the `svix` SDK.

## Data Model Summary

Kafka topic `core-api.product-events` with 3 partitions, keyed by product id. Svix keeps its data in its own Postgres.

## Component Interactions

```mermaid
flowchart LR
    A[core-api] -->|product events| K[(Kafka)]
    K --> R[event-relay]
    R -->|messages| S[Svix server]
    S --> D[(Postgres)]
    S -->|OTLP gRPC| C[Collector]
    C --> O[OpenObserve]
    A -->|OTLP HTTP| O
    R -->|OTLP HTTP| O
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Stack | `scripts/stack-env.test.mjs` | U1-stack |
| Events | new `src/core-api/tests/system/events.test.ts` | U2-events |
| Relay | new `src/event-relay/tests/relay.test.ts` | U3-relay |
| Path | new `tests/stack/path.test.ts` | U4-path |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `scripts/stack-env.mjs` | ba70716 | U1-stack |
| `src/core-api/src/app.ts` | ba70716 | U2-events |
| `src/core-api/src/products/routes.ts` | ba70716 | U2-events |
| `.github/workflows/ravintio.yml` | ba70716 | U4-path |

## Concurrency plan

The run speed is `standard`, so one agent runs the units in order.

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1-stack | none | `deploy/`, `scripts/` | 1 | Standard speed runs one unit at a time | `scripts/stack-env.mjs` |
| U2-events | U1-stack | `src/core-api/`, `package-lock.json` | 2 | Needs the Kafka settings | `package-lock.json` |
| U3-relay | U2-events | `src/event-relay/`, `package-lock.json` | 3 | Needs the event schemas | `package-lock.json` |
| U4-path | U3-relay | `tests/stack/`, `package.json`, `.github/workflows/ravintio.yml` | 4 | Needs both services | `package.json` |
| U5-docs | U4-path | `src/*/component.yml`, `src/*/docs/`, `docs/`, `README.md` | 5 | Docs describe the finished change | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Each event goes to every partner application | The relay filters by a partner list later |

## Open Questions

None. ADR-0005 settles the choices.
