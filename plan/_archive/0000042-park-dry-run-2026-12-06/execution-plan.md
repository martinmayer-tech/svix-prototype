# Execution Plan - ravintio-north-star

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000042-park-dry-run
**Version:** 0.18.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| None | plan | No inbox skill applies |

## Functional Requirements Directory

Each file follows the [Requirement Template](../../ravintio-north-star/templates/requirement.template.md).

| File | Requirement |
|------|------------|
| [req-001-finish-pr-dry-run.md](requirements/req-001-finish-pr-dry-run.md) | Preview the chore PR |
| [req-002-park-dry-run.md](requirements/req-002-park-dry-run.md) | Preview the full park |
| [req-003-rules.md](requirements/req-003-rules.md) | Name the dry run in the Park Command |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Reliability | Pack suite regressions | 0 new failures against `baseline-failures.md` | `node --test 'ravintio-north-star/tests/*.test.mjs'` |
| NFR-002 | Safety | Dry run writes | No change to branch, refs, tree, or remote | `tests/park.test.mjs` |

## API Summary

The dry run makes the existing GitHub REST list call only.

## Data Model Summary

Not applicable. No data changes.

## Component Interactions

```mermaid
flowchart LR
    P[park --dry-run] --> C[park checks] --> PP[print push] --> F[finish-pr dry run]
    F --> L[live list call] --> E{PR exists?}
    E -- yes --> S[print skip]
    E -- no --> R[ls-remote chore] --> PL[print base, commit, push, create]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Finish-pr dry run | new tests in `tests/park.test.mjs` | U1-finish |
| Park dry run | new test in `tests/park.test.mjs` | U2-park |
| Park Command | extended rule test in `tests/park.test.mjs` | U3-rules |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `ravintio-north-star/skills/ravintio-orchestrator/scripts/park.mjs` | dfdd397 | U1-finish |
| `ravintio-north-star/tests/park.test.mjs` | dfdd397 | U1-finish |
| `ravintio-north-star/skills/ravintio-orchestrator/references/orchestrator-session-commands.md` | dfdd397 | U3-rules |
| `docs/decisions-index.md` | 483981a | U4-docs |
| `docs/architecture-overview.md` | 483981a | U4-docs |

## Concurrency plan

The run speed is `standard`, so one agent runs the units in order.

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1-finish | none | `ravintio-north-star/skills/ravintio-orchestrator/scripts/park.mjs`, `ravintio-north-star/tests/park.test.mjs`, `.claude/skills/` | 1 | Standard speed runs one unit at a time | `park.mjs`, `tests/park.test.mjs` |
| U2-park | U1-finish | `ravintio-north-star/skills/ravintio-orchestrator/scripts/park.mjs`, `ravintio-north-star/tests/park.test.mjs`, `.claude/skills/` | 2 | Shares the script and test | `park.mjs`, `tests/park.test.mjs` |
| U3-rules | U2-park | `ravintio-north-star/skills/ravintio-orchestrator/references/orchestrator-session-commands.md`, `ravintio-north-star/tests/park.test.mjs`, `.claude/skills/` | 3 | Shares the test file | `tests/park.test.mjs` |
| U4-docs | U3-rules | `docs/decisions-index.md`, `docs/architecture-overview.md` | 4 | Living docs must describe the finished change | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | `git ls-remote` reads the remote chore branch with no fetch | The base line reads `origin/main` |

## Open Questions

None. ADR-0034 settles the choices.
