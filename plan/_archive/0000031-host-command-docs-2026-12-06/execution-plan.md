# Execution Plan - ravintio-north-star

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000031-host-command-docs
**Version:** 0.12.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| None | plan | No inbox skill applies |

## Functional Requirements Directory

Each file follows the [Requirement Template](../../ravintio-north-star/templates/requirement.template.md).

| File | Requirement |
|------|------------|
| [req-001-ship-pr-form.md](requirements/req-001-ship-pr-form.md) | Lead ship with the REST create form |
| [req-002-merge-guard-reads.md](requirements/req-002-merge-guard-reads.md) | Name the read route in the block message and the standard |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Reliability | Pack suite regressions | 0 new failures against `baseline-failures.md` | `node --test 'ravintio-north-star/tests/*.test.mjs'` |
| NFR-002 | Security | `merge-guard` decisions | The same allow and block results | `tests/merge-guard.test.mjs` |

## API Summary

Not applicable.

## Data Model Summary

Not applicable. No data changes.

## Component Interactions

```mermaid
flowchart LR
    S[ship] --> C[REST create form] --> PR[PR]
    B[blocked command] --> M[merge-guard message] --> G[Grep tool or a lone read]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Ship text | new `tests/host-commands.test.mjs`. `tests/housekeeping.test.mjs` reads the ship rules | U1-ship |
| Message and standard | new tests in `tests/host-commands.test.mjs`. `tests/merge-guard.test.mjs` runs the lists | U2-guard |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `ravintio-north-star/skills/ravintio-ship/SKILL.md` | 9351e2d | U1-ship |
| `ravintio-north-star/hooks/enforcement/merge-guard.mjs` | bde49e9 | U2-guard |
| `ravintio-north-star/standards/hook-enforcement.md` | bde49e9 | U2-guard |
| `docs/decisions-index.md` | 7a65f0a | U3-docs |

## Concurrency plan

The run speed is `standard`, so one agent runs the units in order.

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1-ship | none | `ravintio-north-star/skills/ravintio-ship/SKILL.md`, `ravintio-north-star/tests/host-commands.test.mjs`, `.claude/skills/` | 1 | Standard speed runs one unit at a time | `tests/host-commands.test.mjs` |
| U2-guard | U1-ship | `ravintio-north-star/hooks/enforcement/merge-guard.mjs`, `ravintio-north-star/standards/hook-enforcement.md`, `ravintio-north-star/tests/host-commands.test.mjs`, `.claude/hooks/` | 2 | Shares the test file with U1-ship | `tests/host-commands.test.mjs` |
| U3-docs | U2-guard | `docs/decisions-index.md` | 3 | Living docs must describe the finished change | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | The agent reads the block message | The agent repeats a blocked shape |

## Open Questions

None. ADR-0026 settles the choices.
