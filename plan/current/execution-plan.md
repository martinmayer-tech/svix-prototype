# Execution Plan - svix-lab

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000012-svix-routing
**Version:** 0.13.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| None | plan | No inbox skill applies |

## Functional Requirements Directory

Each file follows the [Requirement Template](../../ravintio-north-star/templates/requirement.template.md).

| File | Requirement |
|------|------------|
| [req-001-event-types.md](requirements/req-001-event-types.md) | Event types |
| [req-002-filters.md](requirements/req-002-filters.md) | Filters and channels |
| [req-003-identity.md](requirements/req-003-identity.md) | Idempotency and identity |
| [req-004-content.md](requirements/req-004-content.md) | Lists and content |
| [req-005-citations.md](requirements/req-005-citations.md) | Knowledge and quiz |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Duration | Routing experiments | Under 30 s | `npm run test:lab` |

## API Summary

No API change.

## Data Model Summary

No data change.

## Component Interactions

```mermaid
flowchart LR
    M[Message: type and channels] --> F{Endpoint filters}
    F -->|no filters| A[Every endpoint]
    F -->|eventTypes match| T[Typed endpoint]
    F -->|a channel matches| C[Channel endpoint]
    F -->|no match| X[Not routed]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Experiments | new `src/svix-lab/experiments/routing.test.ts` | U1-routing |
| Knowledge | `src/svix-lab/docs/knowledge/`, `src/svix-lab/quiz/bank.json` | U2-knowledge |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `src/svix-lab/src/harness.ts` | fab53b2 | U1-routing |

## Concurrency plan

The run speed is `standard`, so one agent runs the units in order.

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1-routing | none | `src/svix-lab/experiments/` | 1 | Standard speed runs one unit at a time | none |
| U2-knowledge | U1-routing | `src/svix-lab/docs/`, `src/svix-lab/quiz/`, `src/svix-lab/component.yml`, `src/svix-lab/package.json`, `docs/` | 2 | Cites the experiments | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Svix does not validate payloads against a schema | E-042 shows the real rule |

## Open Questions

None. ADR-0015 settles the choices.
