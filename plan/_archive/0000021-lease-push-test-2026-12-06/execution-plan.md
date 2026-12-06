# Execution Plan - ravintio-north-star

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000021-lease-push-test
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
| [req-001-branch-reset-script.md](requirements/req-001-branch-reset-script.md) | Run the branch reset from one tested script |
| [req-002-step5-call.md](requirements/req-002-step5-call.md) | Call the script from north-star Step 5 |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Reliability | Pack suite regressions | 0 new failures against `baseline-failures.md` | `node --test 'ravintio-north-star/tests/*.test.mjs'` |
| NFR-002 | Performance | Reset test time | under 5 seconds | `tests/branch-reset.test.mjs` |

## API Summary

Not applicable. One new local script.

## Data Model Summary

Not applicable. No data changes.

## Component Interactions

```mermaid
flowchart LR
    W[close-run wait] --> R[branch-reset.mjs]
    R --> D{dirty tree?}
    D -- yes --> X[exit 2]
    D -- no --> F[fetch --prune, checkout -B] --> L{remote branch?}
    L -- exists --> P1[push --force-with-lease]
    L -- gone --> P2[push -u]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New script | new `tests/branch-reset.test.mjs` | U1-reset |
| Step 5 text | `tests/north-star.test.mjs` reads item 6 for the wait and both push forms | U1-reset |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `ravintio-north-star/skills/ravintio-north-star/SKILL.md` | 9351e2d | U1-reset |
| `ravintio-north-star/component.yml` | 9351e2d | U2-docs |
| `docs/architecture-overview.md` | 9351e2d | U2-docs |

## Concurrency plan

The run speed is `standard`, so one agent runs the units in order.

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1-reset | none | `ravintio-north-star/scripts/branch-reset.mjs`, `ravintio-north-star/tests/branch-reset.test.mjs`, `ravintio-north-star/skills/ravintio-north-star/`, `.claude/skills/` | 1 | Standard speed runs one unit at a time | none |
| U2-docs | U1-reset | `ravintio-north-star/component.yml`, `docs/architecture-overview.md` | 2 | Living docs must describe the finished change | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | The test host has `git` | The test fails at its first call |

## Open Questions

None. ADR-0021 settles the choices.
