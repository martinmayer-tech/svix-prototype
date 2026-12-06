# Execution Plan - ravintio-north-star

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000013-check-automation
**Version:** 0.5.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| None | plan | No inbox skill applies |

## Functional Requirements Directory

Each file follows the [Requirement Template](../../ravintio-north-star/templates/requirement.template.md).

| File | Requirement |
|------|------------|
| [req-001-tap-baseline.md](requirements/req-001-tap-baseline.md) | Read node:test TAP output in `baseline-failures.mjs` |
| [req-002-p2-docs-check.md](requirements/req-002-p2-docs-check.md) | Run the docs ship check before the P2 full suite |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Reliability | Pack suite regressions | 0 new failures against `baseline-failures.md` | `node --test 'ravintio-north-star/tests/*.test.mjs'` |
| NFR-002 | Performance | `record` on a 93-test TAP output | under 1 second | `time` on the P3 run |

## API Summary

Not applicable. The script keeps its command line.

## Data Model Summary

Not applicable. No data changes.

## Component Interactions

```mermaid
flowchart LR
    O[runner output] --> D{format}
    D -- Feature suites line --> P[pack runner parser]
    D -- tests line --> T[TAP parser]
    D -- neither --> X[exit 2]
    P --> B[record or check]
    T --> B
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Script change | none found for `baseline-failures.mjs` | U1-tap |
| New test | `tests/baseline-failures.test.mjs` | U1-tap |
| P0 start step 3 text | `tests/gates.test.mjs` reads the file for context words only | U1-tap |
| Implement skill text | none found. A new test goes in `tests/gates.test.mjs` | U2-docs-check |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `ravintio-north-star/scripts/baseline-failures.mjs` | c9347aa | U1-tap |
| `ravintio-north-star/skills/ravintio-orchestrator/references/orchestrator-p0-start-actions.md` | 94580ef | U1-tap |
| `ravintio-north-star/skills/ravintio-validate-and-accept/SKILL.md` | c9347aa | U1-tap |
| `ravintio-north-star/skills/ravintio-implement/SKILL.md` | c9347aa | U2-docs-check |
| `ravintio-north-star/component.yml` | 4d2af41 | U3-docs |
| `docs/architecture-overview.md` | 4d2af41 | U3-docs |

## Concurrency plan

The run speed is `standard`, so one agent runs the units in order.

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1-tap | none | `ravintio-north-star/scripts/baseline-failures.mjs`, `ravintio-north-star/tests/baseline-failures.test.mjs`, `ravintio-north-star/skills/ravintio-orchestrator/references/`, `ravintio-north-star/skills/ravintio-validate-and-accept/`, `.claude/skills/` | 1 | Standard speed runs one unit at a time | none |
| U2-docs-check | U1-tap | `ravintio-north-star/skills/ravintio-implement/`, `ravintio-north-star/tests/gates.test.mjs`, `.claude/skills/` | 2 | Both units write `.claude/skills/` | `.claude/skills/` |
| U3-docs | U2-docs-check | `ravintio-north-star/component.yml`, `docs/architecture-overview.md` | 3 | Living docs must describe the finished change | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | node:test prints top-level results with no indent | A subtest counts as a failure. The nested sample test catches it. |

## Open Questions

None. ADR-0017 settles the choices.
