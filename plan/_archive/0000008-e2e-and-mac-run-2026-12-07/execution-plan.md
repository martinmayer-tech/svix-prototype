# Execution Plan - tests

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000008-e2e-and-mac-run
**Version:** 0.9.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| None | plan | No inbox skill applies |

## Functional Requirements Directory

Each file follows the [Requirement Template](../../ravintio-north-star/templates/requirement.template.md).

| File | Requirement |
|------|------------|
| [req-001-portal-registration.md](requirements/req-001-portal-registration.md) | Register in the portal |
| [req-002-journey.md](requirements/req-002-journey.md) | Follow an order on the site |
| [req-003-portal-deliveries.md](requirements/req-003-portal-deliveries.md) | Deliveries in the portal |
| [req-004-traces.md](requirements/req-004-traces.md) | Traces in OpenObserve |
| [req-005-mac-guide.md](requirements/req-005-mac-guide.md) | Mac run guide |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Duration | Journey test on the cloud stack | Under 90 s | `tests/e2e/journey.spec.ts` |
| NFR-002 | Accessibility | Serious or critical axe findings on journey pages | 0 | `tests/e2e/journey.spec.ts` |

## API Summary

No API change. The test reads the OpenObserve search API.

## Data Model Summary

No data change.

## Component Interactions

```mermaid
flowchart LR
    T[Journey test] -->|sign in, add endpoint| PO[Portal]
    PO --> SV[Svix]
    T -->|records| API[core-api]
    API --> K[(Kafka)] --> R[Relay] --> SV
    SV -->|Basic auth| RC[Receiver]
    RC --> B[BFF] --> S[Site]
    T -->|SQL search| O2[OpenObserve]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Journey | new `tests/e2e/journey.spec.ts` | U1-journey |
| Traces | new `tests/e2e/traces.ts` | U2-traces |
| Guide | new `docs/mac-run-guide.md` | U3-guide |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `tests/e2e/portal.spec.ts` | 1a5a2e8 | U1-journey |
| `tests/e2e/partner-site.spec.ts` | 1a5a2e8 | U1-journey |

## Concurrency plan

The run speed is `standard`, so one agent runs the units in order.

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1-journey | none | `tests/e2e/` | 1 | Standard speed runs one unit at a time | none |
| U2-traces | U1-journey | `tests/e2e/` | 2 | Extends the journey | none |
| U3-guide | U2-traces | `docs/`, `README.md` | 3 | The guide cites the finished tests | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | OpenObserve makes a trace searchable within 30 s | The test waits longer |

## Open Questions

None. ADR-0010 settles the choices.
