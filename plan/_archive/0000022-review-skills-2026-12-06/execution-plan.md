# Execution Plan - ravintio-north-star

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000022-review-skills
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
| [req-001-workflow-review.md](requirements/req-001-workflow-review.md) | Add the workflow review skill and its template |
| [req-002-north-star-review-report.md](requirements/req-002-north-star-review-report.md) | Add the downloadable report template and the Step 6 item |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Reliability | Pack suite regressions | 0 new failures against `baseline-failures.md` | `node --test 'ravintio-north-star/tests/*.test.mjs'` |

## API Summary

Not applicable.

## Data Model Summary

Not applicable. No data changes.

## Component Interactions

```mermaid
flowchart LR
    H[human asks for a review] --> W[ravintio-workflow-review] --> B[backlog entries] --> R[review report]
    L[loop end, Step 6] --> T[north star review report template] --> D[downloadable report]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New skill and template | new `tests/review-skills.test.mjs` | U1-review |
| Step 6 text and report template | new tests in `tests/review-skills.test.mjs`. `tests/north-star.test.mjs` reads Step 6 | U2-report |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `ravintio-north-star/skills/ravintio-north-star/SKILL.md` | fc08561 | U2-report |
| `ravintio-north-star/component.yml` | fc08561 | U3-docs |
| `ravintio-north-star/pipeline-reference.md` | b93f95d | U3-docs |
| `docs/architecture-overview.md` | fc08561 | U3-docs |

## Concurrency plan

The run speed is `standard`, so one agent runs the units in order.

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1-review | none | `ravintio-north-star/skills/ravintio-workflow-review/`, `ravintio-north-star/templates/workflow-review.template.md`, `ravintio-north-star/tests/review-skills.test.mjs`, `.claude/skills/` | 1 | Standard speed runs one unit at a time | `tests/review-skills.test.mjs` |
| U2-report | U1-review | `ravintio-north-star/templates/north-star-review-report.template.md`, `ravintio-north-star/skills/ravintio-north-star/`, `ravintio-north-star/tests/review-skills.test.mjs`, `.claude/skills/` | 2 | Shares the test file with U1-review | `tests/review-skills.test.mjs` |
| U3-docs | U2-report | `ravintio-north-star/component.yml`, `ravintio-north-star/pipeline-reference.md`, `docs/architecture-overview.md` | 3 | Living docs must describe the finished change | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Claude Code loads any folder under `.claude/skills/` | The human can't call the skill by name |

## Open Questions

None. ADR-0022 settles the choices.
