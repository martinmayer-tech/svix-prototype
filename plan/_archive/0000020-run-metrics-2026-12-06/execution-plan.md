# Execution Plan - ravintio-north-star

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000020-run-metrics
**Version:** 0.7.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| None | plan | No inbox skill applies |

## Functional Requirements Directory

Each file follows the [Requirement Template](../../ravintio-north-star/templates/requirement.template.md).

| File | Requirement |
|------|------------|
| [req-001-p4-close.md](requirements/req-001-p4-close.md) | Close the P4 block at the merge time |
| [req-002-rework-unit.md](requirements/req-002-rework-unit.md) | Map each rework to its unit |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Reliability | Pack suite regressions | 0 new failures against `baseline-failures.md` | `node --test 'ravintio-north-star/tests/*.test.mjs'` |
| NFR-002 | Reliability | A closed log passes the build-log check | exit 0 | `tests/run-metrics.test.mjs` |

## API Summary

Not applicable. One new local script.

## Data Model Summary

Not applicable. No data changes.

## Component Interactions

```mermaid
flowchart LR
    S3[ship Step 3: provisional P4 time] --> SQ[squash]
    SQ --> C[build-log-close.mjs --end merge time]
    C --> R[post-squash commit]
    L[Rework line with unit] --> M[workflow-metrics.mjs] --> D[dispatch row of that unit]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New close script | new `tests/run-metrics.test.mjs` | U1-close |
| North-star Step 5 and ship Step 3 text | `tests/north-star.test.mjs` and `tests/ship-order.test.mjs` read them | U1-close |
| Metrics mapping | `tests/ship-order.test.mjs` reads the CI row only. New tests in `tests/run-metrics.test.mjs` | U2-rework |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `ravintio-north-star/skills/ravintio-north-star/SKILL.md` | 4d2af41 | U1-close |
| `ravintio-north-star/skills/ravintio-ship/SKILL.md` | bde49e9 | U1-close |
| `ravintio-north-star/scripts/workflow-metrics.mjs` | b93f95d | U2-rework |
| `ravintio-north-star/skills/ravintio-implement/SKILL.md` | bde49e9 | U2-rework |
| `ravintio-north-star/skills/ravintio-validate-and-accept/SKILL.md` | bde49e9 | U2-rework |
| `ravintio-north-star/standards/workflow-governance-standards.md` | b93f95d | U2-rework |
| `ravintio-north-star/component.yml` | bde49e9 | U3-docs |
| `docs/architecture-overview.md` | bde49e9 | U3-docs |

## Concurrency plan

The run speed is `standard`, so one agent runs the units in order.

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1-close | none | `ravintio-north-star/scripts/build-log-close.mjs`, `ravintio-north-star/skills/ravintio-north-star/`, `ravintio-north-star/skills/ravintio-ship/`, `ravintio-north-star/tests/run-metrics.test.mjs`, `.claude/skills/` | 1 | Standard speed runs one unit at a time | `tests/run-metrics.test.mjs` |
| U2-rework | U1-close | `ravintio-north-star/scripts/workflow-metrics.mjs`, `ravintio-north-star/skills/ravintio-implement/`, `ravintio-north-star/skills/ravintio-validate-and-accept/`, `ravintio-north-star/standards/`, `ravintio-north-star/tests/run-metrics.test.mjs`, `.claude/skills/` | 2 | Shares the test file with U1-close | `tests/run-metrics.test.mjs` |
| U3-docs | U2-rework | `ravintio-north-star/component.yml`, `docs/architecture-overview.md` | 3 | Living docs must describe the finished change | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | The archived log holds one P4 block and one Summary | The script exits 2, and the provisional time stays |

## Open Questions

None. ADR-0020 settles the choices.
