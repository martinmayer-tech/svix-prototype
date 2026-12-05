# Execution Plan - ravintio-north-star

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000003-context-clear-wording
**Version:** 0.2.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| None | plan | No inbox skill applies |

## Functional Requirements Directory

Each file follows the [Requirement Template](../../ravintio-north-star/templates/requirement.template.md).

| File | Requirement |
|------|------------|
| [req-001-context-hygiene-wording.md](requirements/req-001-context-hygiene-wording.md) | Context hygiene rules name agent actions only |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Reliability | Pack suite regressions | 0 new failures against `baseline-failures.md` | `node --test 'ravintio-north-star/tests/*.test.mjs'` |
| NFR-002 | Quality | Prose breaches in changed files | 0 above the prose-check baseline | `prose-check.mjs` in the `commit-msg` and CI checks |

## API Summary

Not applicable. The feature changes skill text only.

## Data Model Summary

Not applicable. The feature changes no data.

## Component Interactions

```mermaid
flowchart LR
    P0[P0 start step 1] --> H[context hygiene rule]
    PI[phase invocation] --> H
    H -->|commit artifacts, continue| N[next phase or feature]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Text change in orchestrator references | `ravintio-north-star/tests/gates.test.mjs` reads `orchestrator-p0-gate.md` only. none found for the three changed references | U1-wording |
| New test | `gates.test.mjs` gains one test. The quoted glob in `baselineCommand` picks it up | U1-wording |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `ravintio-north-star/skills/ravintio-orchestrator/references/orchestrator-context-hygiene.md` | c9347aa | U1-wording |
| `ravintio-north-star/skills/ravintio-orchestrator/references/orchestrator-phase-invocation.md` | c9347aa | U1-wording |
| `ravintio-north-star/skills/ravintio-orchestrator/references/orchestrator-p0-start-actions.md` | c9347aa | U1-wording |
| `ravintio-north-star/skills/ravintio-orchestrator/SKILL.md` | c9347aa | U1-wording |
| `ravintio-north-star/tests/gates.test.mjs` | c9347aa | U1-wording |
| `ravintio-north-star/component.yml` | c9347aa | U2-docs |
| `docs/architecture-overview.md` | c9347aa | U2-docs |

## Concurrency plan

The run speed is `standard`, so one agent runs the units in order.

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1-wording | none | `ravintio-north-star/skills/ravintio-orchestrator/`, `ravintio-north-star/tests/gates.test.mjs`, `.claude/skills/ravintio-orchestrator/` | 1 | The only code unit | none |
| U2-docs | U1-wording | `ravintio-north-star/component.yml`, `docs/architecture-overview.md` | 2 | Living docs must describe the finished rules | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | The host compacts context on its own | A long run fills its context. Files still carry all state. |

## Open Questions

None. ADR-0013 settles the wording.
