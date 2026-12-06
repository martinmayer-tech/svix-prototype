# Execution Plan - ravintio-north-star

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000040-archive-log-check
**Version:** 0.16.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| None | plan | No inbox skill applies |

## Functional Requirements Directory

Each file follows the [Requirement Template](../../ravintio-north-star/templates/requirement.template.md).

| File | Requirement |
|------|------------|
| [req-001-merged-skip.md](requirements/req-001-merged-skip.md) | Skip checks 10 and 13 on a merged log |
| [req-002-review-rule.md](requirements/req-002-review-rule.md) | Run the log check in the workflow review |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Reliability | Pack suite regressions | 0 new failures against `baseline-failures.md` | `node --test 'ravintio-north-star/tests/*.test.mjs'` |
| NFR-002 | Compatibility | Unmerged logs | Every check still runs | `tests/archive-log-check.test.mjs` |

## API Summary

Not applicable.

## Data Model Summary

Not applicable. No data changes.

## Component Interactions

```mermaid
flowchart LR
    L[build log] --> M{Merged: line?}
    M -- yes --> S[skip checks 10 and 13] --> O[other checks]
    M -- no --> A[all checks]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Merged skip and archives | new `tests/archive-log-check.test.mjs` | U1-skip |
| Review rule | new test in `tests/archive-log-check.test.mjs` | U2-docs |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `ravintio-north-star/scripts/build-log-check.mjs` | c9e0c71 | U1-skip |
| `ravintio-north-star/skills/ravintio-workflow-review/SKILL.md` | c9e0c71 | U2-docs |
| `docs/decisions-index.md` | da5ea06 | U2-docs |
| `docs/architecture-overview.md` | dfdd397 | U2-docs |

## Concurrency plan

The run speed is `standard`, so one agent runs the units in order.

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1-skip | none | `ravintio-north-star/scripts/build-log-check.mjs`, `ravintio-north-star/tests/archive-log-check.test.mjs` | 1 | Standard speed runs one unit at a time | `tests/archive-log-check.test.mjs` |
| U2-docs | U1-skip | `ravintio-north-star/skills/ravintio-workflow-review/SKILL.md`, `ravintio-north-star/tests/archive-log-check.test.mjs`, `docs/decisions-index.md`, `docs/architecture-overview.md`, `.claude/skills/` | 2 | Shares the test file with U1-skip | `tests/archive-log-check.test.mjs` |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Each feature writes `Merged:` only after its squash | The history checks skip too early on that log |

## Open Questions

None. ADR-0032 settles the choices.
