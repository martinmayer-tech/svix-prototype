# Execution Plan - ravintio-north-star

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000041-run-scripts
**Version:** 0.17.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| None | plan | No inbox skill applies |

## Functional Requirements Directory

Each file follows the [Requirement Template](../../ravintio-north-star/templates/requirement.template.md).

| File | Requirement |
|------|------------|
| [req-001-run-start.md](requirements/req-001-run-start.md) | Start a run from one script |
| [req-002-run-archive.md](requirements/req-002-run-archive.md) | Archive a run from one script |
| [req-003-rules.md](requirements/req-003-rules.md) | Name the scripts in the rules |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Reliability | Pack suite regressions | 0 new failures against `baseline-failures.md` | `node --test 'ravintio-north-star/tests/*.test.mjs'` |
| NFR-002 | Safety | Refusals | Each refusal exits 2 and changes no file | `tests/run-scripts.test.mjs` |

## API Summary

Not applicable.

## Data Model Summary

Not applicable. No data changes.

## Component Interactions

```mermaid
flowchart LR
    RS[run-start.mjs] --> RM[roadmap row active] --> SN[sentinels] --> BL[init and open 0] --> BA[baseline]
    SU[summary] --> RA[run-archive.mjs] --> CK[build-log-check] --> RP[report table] --> AR[archive] --> CL[remove plan/current and sentinels]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Run start | new `tests/run-scripts.test.mjs` | U1-start |
| Run archive | new tests in `tests/run-scripts.test.mjs` | U2-archive |
| Rules | new test in `tests/run-scripts.test.mjs` | U3-rules |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `ravintio-north-star/scripts/build-log-phase.mjs` | dfdd397 | U1-start |
| `ravintio-north-star/scripts/workflow-metrics.mjs` | c9e0c71 | U2-archive |
| `ravintio-north-star/skills/ravintio-orchestrator/references/orchestrator-p0-start-actions.md` | b1e203c | U3-rules |
| `ravintio-north-star/skills/ravintio-ship/SKILL.md` | b1e203c | U3-rules |
| `ravintio-north-star/templates/build-log.template.md` | c9e0c71 | U3-rules |
| `docs/decisions-index.md` | 7ca8dd4 | U4-docs |
| `docs/architecture-overview.md` | 7ca8dd4 | U4-docs |

## Concurrency plan

The run speed is `standard`, so one agent runs the units in order.

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1-start | none | `ravintio-north-star/scripts/run-start.mjs`, `ravintio-north-star/tests/run-scripts.test.mjs` | 1 | Standard speed runs one unit at a time | `tests/run-scripts.test.mjs` |
| U2-archive | U1-start | `ravintio-north-star/scripts/run-archive.mjs`, `ravintio-north-star/tests/run-scripts.test.mjs` | 2 | Shares the test file | `tests/run-scripts.test.mjs` |
| U3-rules | U2-archive | `ravintio-north-star/skills/ravintio-orchestrator/references/orchestrator-p0-start-actions.md`, `ravintio-north-star/skills/ravintio-ship/SKILL.md`, `ravintio-north-star/templates/build-log.template.md`, `ravintio-north-star/tests/run-scripts.test.mjs`, `.claude/skills/` | 3 | Shares the test file | `tests/run-scripts.test.mjs` |
| U4-docs | U3-rules | `docs/decisions-index.md`, `docs/architecture-overview.md` | 4 | Living docs must describe the finished change | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | The roadmap keeps its table and change-log shape | `run-start.mjs` refuses and the agent sets the row by hand |

## Open Questions

None. ADR-0033 settles the choices.
