# Execution Plan - ravintio-north-star

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000035-phase-block-script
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
| [req-001-phase-blocks.md](requirements/req-001-phase-blocks.md) | Write the header, blocks, lines, and Summary from one script |
| [req-002-rules.md](requirements/req-002-rules.md) | Name the script in the four rules |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Reliability | Pack suite regressions | 0 new failures against `baseline-failures.md` | `node --test 'ravintio-north-star/tests/*.test.mjs'` |
| NFR-002 | Correctness | Script-written logs | A full log passes `build-log-check.mjs` | `tests/phase-block.test.mjs` |

## API Summary

Not applicable.

## Data Model Summary

Not applicable. No data changes.

## Component Interactions

```mermaid
flowchart LR
    I[init] --> O[open n] --> L[line] --> C[close n] --> O
    C --> S[summary at P4] --> K[build-log-check.mjs]
    S --> X[build-log-close.mjs at the squash]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New script | new `tests/phase-block.test.mjs` | U1-script |
| Rules | new test in `tests/phase-block.test.mjs` | U2-rules |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `ravintio-north-star/templates/build-log.template.md` | c9e0c71 | U1-script |
| `ravintio-north-star/scripts/build-log-mark.mjs` | c9e0c71 | U1-script |
| `ravintio-north-star/skills/ravintio-orchestrator/references/orchestrator-p0-start-actions.md` | e86d0f9 | U2-rules |
| `ravintio-north-star/skills/ravintio-orchestrator/references/orchestrator-phase-invocation.md` | c9e0c71 | U2-rules |
| `ravintio-north-star/skills/ravintio-ship/SKILL.md` | c9e0c71 | U2-rules |
| `docs/decisions-index.md` | f5d875a | U3-docs |
| `docs/architecture-overview.md` | c9e0c71 | U3-docs |

## Concurrency plan

The run speed is `standard`, so one agent runs the units in order.

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1-script | none | `ravintio-north-star/scripts/build-log-phase.mjs`, `ravintio-north-star/tests/phase-block.test.mjs` | 1 | Standard speed runs one unit at a time | `tests/phase-block.test.mjs` |
| U2-rules | U1-script | `ravintio-north-star/skills/ravintio-orchestrator/references/orchestrator-p0-start-actions.md`, `ravintio-north-star/skills/ravintio-orchestrator/references/orchestrator-phase-invocation.md`, `ravintio-north-star/skills/ravintio-ship/SKILL.md`, `ravintio-north-star/tests/phase-block.test.mjs`, `.claude/skills/` | 2 | Shares the test file with U1-script | `tests/phase-block.test.mjs` |
| U3-docs | U2-rules | `docs/decisions-index.md`, `docs/architecture-overview.md` | 3 | Living docs must describe the finished change | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | The template block shape stays stable | The script test fails on a template change |

## Open Questions

None. ADR-0029 settles the choices.
