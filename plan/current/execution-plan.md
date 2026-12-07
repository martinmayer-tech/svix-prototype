# Execution Plan - svix-lab

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000011-svix-delivery
**Version:** 0.12.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| None | plan | No inbox skill applies |

## Functional Requirements Directory

Each file follows the [Requirement Template](../../ravintio-north-star/templates/requirement.template.md).

| File | Requirement |
|------|------------|
| [req-001-planned-capture.md](requirements/req-001-planned-capture.md) | Planned capture server |
| [req-002-outcomes.md](requirements/req-002-outcomes.md) | Success and failure |
| [req-003-retries.md](requirements/req-003-retries.md) | Retry timing |
| [req-004-timeout.md](requirements/req-004-timeout.md) | Timeout and attempts |
| [req-005-recovery.md](requirements/req-005-recovery.md) | Resend, recover, and status |
| [req-006-citations.md](requirements/req-006-citations.md) | Knowledge and quiz |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Duration | Delivery experiments | Under 90 s | `npm run test:lab` |

## API Summary

No API change.

## Data Model Summary

No data change.

## Component Interactions

```mermaid
flowchart LR
    M[Message] --> A1[Attempt 1]
    A1 -->|2xx| OK[Success]
    A1 -->|3xx, 4xx, 5xx, timeout| W1[about 5 s]
    W1 --> A2[Attempt 2]
    A2 -->|fail| W2[about 5 min]
    W2 --> A3[Attempt 3 and later]
    R[resend or recover] -->|manual attempt| A1
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Harness | `src/svix-lab/src/harness.ts` | U1-plan |
| Experiments | new `src/svix-lab/experiments/delivery.test.ts` | U2-delivery |
| Knowledge | `src/svix-lab/docs/knowledge/`, `src/svix-lab/quiz/bank.json` | U3-knowledge |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `src/svix-lab/src/harness.ts` | 05d3605 | U1-plan |

## Concurrency plan

The run speed is `standard`, so one agent runs the units in order.

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1-plan | none | `src/svix-lab/src/`, `src/svix-lab/tests/` | 1 | Standard speed runs one unit at a time | none |
| U2-delivery | U1-plan | `src/svix-lab/experiments/` | 2 | Needs the planned capture | none |
| U3-knowledge | U2-delivery | `src/svix-lab/docs/`, `src/svix-lab/quiz/`, `src/svix-lab/component.yml`, `src/svix-lab/package.json`, `docs/` | 3 | Cites the experiments | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | The default schedule starts at 5 s, then 5 min | The timing experiment shows the real values |

## Open Questions

None. ADR-0014 settles the choices.
