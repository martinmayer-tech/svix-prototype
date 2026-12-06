# Execution Plan - ravintio-north-star

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000032-log-fidelity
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
| [req-001-wall-clock-seconds.md](requirements/req-001-wall-clock-seconds.md) | Record, check, and close the wall clock in seconds |
| [req-002-marker-timing.md](requirements/req-002-marker-timing.md) | Refuse a GREEN in the same second as its RED |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Reliability | Pack suite regressions | 0 new failures against `baseline-failures.md` | `node --test 'ravintio-north-star/tests/*.test.mjs'` |
| NFR-002 | Compatibility | Old logs | A log with no seconds row passes `build-log-check.mjs` | `tests/log-fidelity.test.mjs` |

## API Summary

Not applicable.

## Data Model Summary

Not applicable. No data changes.

## Component Interactions

```mermaid
flowchart LR
    B[phase block] --> S[Wall clock and Wall clock s] --> K[build-log-check.mjs]
    S --> X[build-log-close.mjs at the squash]
    R[RED] --> C[unit check] --> G[GREEN, refused in the same second as RED]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Seconds rows | new `tests/log-fidelity.test.mjs`. `tests/build-log-check.test.mjs` and `tests/run-metrics.test.mjs` run the scripts | U1-seconds |
| GREEN timing and the rule | new tests in `tests/log-fidelity.test.mjs` | U2-marks |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `ravintio-north-star/templates/build-log.template.md` | c9347aa | U1-seconds |
| `ravintio-north-star/scripts/build-log-check.mjs` | c9347aa | U1-seconds |
| `ravintio-north-star/scripts/build-log-close.mjs` | 9351e2d | U1-seconds |
| `ravintio-north-star/scripts/build-log-mark.mjs` | c9347aa | U2-marks |
| `ravintio-north-star/skills/ravintio-implement/SKILL.md` | 9351e2d | U2-marks |
| `ravintio-north-star/skills/ravintio-orchestrator/references/orchestrator-phase-invocation.md` | 94580ef | U3-docs |
| `ravintio-north-star/skills/ravintio-ship/SKILL.md` | ccd6bca | U3-docs |
| `ravintio-north-star/skills/ravintio-workflow-review/SKILL.md` | 1289d2c | U3-docs |
| `docs/decisions-index.md` | ccd6bca | U3-docs |
| `docs/architecture-overview.md` | ccd6bca | U3-docs |

## Concurrency plan

The run speed is `standard`, so one agent runs the units in order.

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1-seconds | none | `ravintio-north-star/templates/build-log.template.md`, `ravintio-north-star/scripts/build-log-check.mjs`, `ravintio-north-star/scripts/build-log-close.mjs`, `ravintio-north-star/tests/log-fidelity.test.mjs` | 1 | Standard speed runs one unit at a time | `tests/log-fidelity.test.mjs` |
| U2-marks | U1-seconds | `ravintio-north-star/scripts/build-log-mark.mjs`, `ravintio-north-star/skills/ravintio-implement/SKILL.md`, `ravintio-north-star/tests/log-fidelity.test.mjs`, `.claude/skills/` | 2 | Shares the test file with U1-seconds | `tests/log-fidelity.test.mjs` |
| U3-docs | U2-marks | `ravintio-north-star/skills/ravintio-orchestrator/references/orchestrator-phase-invocation.md`, `ravintio-north-star/skills/ravintio-ship/SKILL.md`, `ravintio-north-star/skills/ravintio-workflow-review/SKILL.md`, `docs/decisions-index.md`, `docs/architecture-overview.md`, `.claude/skills/` | 3 | Living docs must describe the finished change | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | A real check takes at least one second | A fast unit sees a refusal and marks again |

## Open Questions

None. ADR-0027 settles the choices.
