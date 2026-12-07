# Execution Plan - partner-receiver

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000004-partner-receiver
**Version:** 0.5.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| None | plan | No inbox skill applies |

## Functional Requirements Directory

Each file follows the [Requirement Template](../../ravintio-north-star/templates/requirement.template.md).

| File | Requirement |
|------|------------|
| [req-001-receiver-checks.md](requirements/req-001-receiver-checks.md) | Receiver checks |
| [req-002-receiver-store.md](requirements/req-002-receiver-store.md) | Receiver store |
| [req-003-webhooks-spec.md](requirements/req-003-webhooks-spec.md) | Webhooks in the API spec |
| [req-004-live-delivery.md](requirements/req-004-live-delivery.md) | Live delivery |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Latency | Receiver answer time | Under 200 ms | `tests/system/webhooks.test.ts` |
| NFR-002 | Safety | Refused webhooks in the store | 0 | `tests/system/webhooks.test.ts` |

## API Summary

`partner-receiver`: `POST /webhooks/svix` and `GET /v1/webhooks`. `core-api`: `webhooks` in `/openapi.json`. Svix calls: endpoint create, `setHeaders`, and attempt list.

## Data Model Summary

`partner-receiver` holds webhooks in memory, keyed by `svix-id`.

## Component Interactions

```mermaid
flowchart LR
    S[Svix server] -->|signed webhook + auth header| A[partner-receiver A]
    S -->|signed webhook + auth header| B[partner-receiver B]
    A --> MA[(memory)]
    B --> MB[(memory)]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Receiver | new `src/partner-receiver/tests/system/webhooks.test.ts` | U1-receiver |
| Spec | `src/core-api/tests/system/openapi.test.ts` | U2-spec |
| Live | new `tests/stack/delivery.test.ts` | U3-live |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `src/core-api/src/app.ts` | de89a6a | U2-spec |
| `deploy/compose.yaml` | de89a6a | U3-live |
| `tests/stack/stack.ts` | de89a6a | U3-live |

## Concurrency plan

The run speed is `standard`, so one agent runs the units in order.

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1-receiver | none | `src/partner-receiver/`, `package-lock.json` | 1 | Standard speed runs one unit at a time | `package-lock.json` |
| U2-spec | U1-receiver | `src/core-api/` | 2 | Standard speed runs one unit at a time | none |
| U3-live | U2-spec | `deploy/`, `tests/` | 3 | Needs the receiver | none |
| U4-docs | U3-live | `src/*/component.yml`, `src/*/docs/`, `docs/`, `README.md` | 4 | Docs describe the finished change | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Svix sends the auth header that the endpoint holds | The portal would put the token in the URL instead |

## Open Questions

None. ADR-0006 settles the choices.
