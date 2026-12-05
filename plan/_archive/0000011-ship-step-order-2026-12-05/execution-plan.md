# Execution Plan - ravintio-north-star

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000011-ship-step-order
**Version:** 0.3.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| None | plan | No inbox skill applies |

## Functional Requirements Directory

Each file follows the [Requirement Template](../../ravintio-north-star/templates/requirement.template.md).

| File | Requirement |
|------|------------|
| [req-001-version-before-archive.md](requirements/req-001-version-before-archive.md) | Ship sets the version before the archive |
| [req-002-post-merge-records.md](requirements/req-002-post-merge-records.md) | Post-PR records land in the post-merge commit |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Reliability | Pack suite regressions | 0 new failures against `baseline-failures.md` | `node --test 'ravintio-north-star/tests/*.test.mjs'` |
| NFR-002 | Quality | Prose breaches in changed files | 0 above the baseline | `prose-check.mjs` |

## API Summary

Not applicable. The pack calls the GitHub REST runs endpoint and defines no API.

## Data Model Summary

Not applicable. No data changes.

## Component Interactions

```mermaid
flowchart LR
    V[Step 4 version] --> A[Step 5 archive] --> R[Step 6 assessment] --> PR[Step 9 PR] --> M[Step 10 CI and squash]
    M --> NS[north-star Step 5 post-merge commit: CI marker, PR link]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Ship skill text change | `tests/gates.test.mjs` reads `ravintio-ship` for human stops only. none found for step order | U1-ship |
| Script output change: `workflow-metrics.mjs` CI row | none found | U2-metrics |
| New tests | a new `tests/ship-order.test.mjs`. The quoted glob in `baselineCommand` picks it up | U1-ship, U2-metrics |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `ravintio-north-star/skills/ravintio-ship/SKILL.md` | c9347aa | U1-ship |
| `ravintio-north-star/skills/ravintio-north-star/SKILL.md` | c9347aa | U1-ship |
| `ravintio-north-star/pipeline-reference.md` | c9347aa | U1-ship |
| `ravintio-north-star/scripts/workflow-metrics.mjs` | c9347aa | U2-metrics |
| `ravintio-north-star/tests/ship-order.test.mjs` | new | U1-ship |
| `ravintio-north-star/component.yml` | 94580ef | U3-docs |
| `docs/architecture-overview.md` | 94580ef | U3-docs |

## Concurrency plan

The run speed is `standard`, so one agent runs the units in order.

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1-ship | none | `ravintio-north-star/skills/ravintio-ship/`, `ravintio-north-star/skills/ravintio-north-star/`, `ravintio-north-star/pipeline-reference.md`, `ravintio-north-star/tests/ship-order.test.mjs`, `.claude/skills/` | 1 | Later units read its step numbers and test file | none |
| U2-metrics | U1-ship | `ravintio-north-star/scripts/workflow-metrics.mjs`, `ravintio-north-star/tests/ship-order.test.mjs` | 2 | Shares the new test file with U1-ship | none |
| U3-docs | U2-metrics | `ravintio-north-star/component.yml`, `docs/architecture-overview.md` | 3 | Living docs must describe the finished change | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | The REST runs call returns `run_started_at` and `updated_at` | No CI marker, and the report reads `not measured` |

## Open Questions

None. ADR-0015 settles the choices.
