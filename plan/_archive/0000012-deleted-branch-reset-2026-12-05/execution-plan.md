# Execution Plan - ravintio-north-star

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000012-deleted-branch-reset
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
| [req-001-deleted-branch-reset.md](requirements/req-001-deleted-branch-reset.md) | Reset the session branch after the cleanup run |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Reliability | Pack suite regressions | 0 new failures against `baseline-failures.md` | `node --test 'ravintio-north-star/tests/*.test.mjs'` |
| NFR-002 | Reliability | Wait on the close run | at most 5 minutes | Step 5 text |

## API Summary

Not applicable. The pack reads the GitHub REST runs list and defines no API.

## Data Model Summary

Not applicable. No data changes.

## Component Interactions

```mermaid
flowchart LR
    S[squash] --> W[wait for close run] --> F[fetch --prune, checkout -B] --> R{remote branch?}
    R -- exists --> L[push --force-with-lease]
    R -- gone --> U[push -u]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| North-star skill text change | `tests/north-star.test.mjs` reads the skill. none found for Step 5 item 6 | U1-reset |
| New test | added to `tests/north-star.test.mjs` | U1-reset |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `ravintio-north-star/skills/ravintio-north-star/SKILL.md` | b93f95d | U1-reset |
| `ravintio-north-star/tests/north-star.test.mjs` | c9347aa | U1-reset |
| `docs/adr/0008-session-branches.md` | c9347aa | U2-docs |
| `ravintio-north-star/component.yml` | b93f95d | U2-docs |
| `docs/architecture-overview.md` | b93f95d | U2-docs |

## Concurrency plan

The run speed is `standard`, so one agent runs the units in order.

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1-reset | none | `ravintio-north-star/skills/ravintio-north-star/`, `ravintio-north-star/tests/north-star.test.mjs`, `.claude/skills/` | 1 | The docs unit describes its text | none |
| U2-docs | U1-reset | `docs/adr/0008-session-branches.md`, `ravintio-north-star/component.yml`, `docs/architecture-overview.md` | 2 | Living docs must describe the finished change | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | The close run shows in the runs list within a minute | The wait ends at 5 minutes, and the remote check still applies |

## Open Questions

None. ADR-0016 settles the choices.
