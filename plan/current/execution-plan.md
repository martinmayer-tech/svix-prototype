# Execution Plan - svix-lab

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000013-svix-endpoints
**Version:** 0.14.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| None | plan | No inbox skill applies |

## Functional Requirements Directory

Each file follows the [Requirement Template](../../ravintio-north-star/templates/requirement.template.md).

| File | Requirement |
|------|------------|
| [req-001-endpoint-fields.md](requirements/req-001-endpoint-fields.md) | Endpoint fields |
| [req-002-headers.md](requirements/req-002-headers.md) | Custom headers |
| [req-003-disable-throttle.md](requirements/req-003-disable-throttle.md) | Disable and throttle |
| [req-004-send-example.md](requirements/req-004-send-example.md) | Send example |
| [req-005-portal.md](requirements/req-005-portal.md) | Portal access |
| [req-006-citations.md](requirements/req-006-citations.md) | Knowledge and quiz |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Duration | Endpoint experiments | Under 30 s | `npm run test:lab` |

## API Summary

No API change.

## Data Model Summary

No data change.

## Component Interactions

```mermaid
flowchart LR
    O[Org token] -->|app-portal-access| P[Portal token: sub = app id]
    P -->|own app, endpoints| OK[200 or 201]
    P -->|app list| F[403]
    P -->|other app| N[404]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Experiments | new `src/svix-lab/experiments/endpoints.test.ts` | U1-endpoints |
| Knowledge | `src/svix-lab/docs/knowledge/`, `src/svix-lab/quiz/bank.json` | U2-knowledge |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `src/svix-lab/src/harness.ts` | fab53b2 | U1-endpoints |

## Concurrency plan

The run speed is `standard`, so one agent runs the units in order.

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1-endpoints | none | `src/svix-lab/experiments/` | 1 | Standard speed runs one unit at a time | none |
| U2-knowledge | U1-endpoints | `src/svix-lab/docs/`, `src/svix-lab/quiz/`, `src/svix-lab/component.yml`, `src/svix-lab/package.json`, `docs/` | 2 | Cites the experiments | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | The OSS server stores `throttleRate` but does not space deliveries | E-057 shows the spacing |

## Open Questions

None. ADR-0016 settles the choices.
