# Execution Plan - ravintio-north-star

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000014-pack-housekeeping
**Version:** 0.6.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| None | plan | No inbox skill applies |

## Functional Requirements Directory

Each file follows the [Requirement Template](../../ravintio-north-star/templates/requirement.template.md).

| File | Requirement |
|------|------------|
| [req-001-local-copy.md](requirements/req-001-local-copy.md) | Name the real pack trees, copy pack edits, and diff the trees |
| [req-002-pr-create-form.md](requirements/req-002-pr-create-form.md) | Write the PR request file and name the create form |
| [req-003-run-file-ignores.md](requirements/req-003-run-file-ignores.md) | Ignore the run files |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Reliability | Pack suite regressions | 0 new failures against `baseline-failures.md` | `node --test 'ravintio-north-star/tests/*.test.mjs'` |
| NFR-002 | Security | Guard match cases | every existing `merge-guard` test passes | `tests/merge-guard.test.mjs` |

## API Summary

Not applicable. No API change.

## Data Model Summary

Not applicable. No data changes.

## Component Interactions

```mermaid
flowchart LR
    E[pack edit] --> C[copy to .claude/] --> D[P3 tree diff]
    W[Write tool: request file] --> P[create call on its own] --> G{guard}
    G -- passes --> PR[PR raised]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Skill text changes | none found for `p0-gate-pack-paths`, the copy step, or Step 9. New tests go in `tests/housekeeping.test.mjs` | U1-copy, U2-create |
| Guard message | `tests/merge-guard.test.mjs` matches `merge-guard` in stdout | U2-create |
| Ignore lines | none found. New test in `tests/housekeeping.test.mjs` | U3-ignores |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `ravintio-north-star/skills/ravintio-orchestrator/references/orchestrator-p0-gate.md` | c9347aa | U1-copy |
| `ravintio-north-star/skills/ravintio-implement/SKILL.md` | e86d0f9 | U1-copy |
| `ravintio-north-star/skills/ravintio-validate-and-accept/SKILL.md` | e86d0f9 | U1-copy |
| `ravintio-north-star/skills/ravintio-ship/SKILL.md` | b93f95d | U2-create |
| `ravintio-north-star/hooks/enforcement/merge-guard.mjs` | c9347aa | U2-create |
| `ravintio-north-star/tests/merge-guard.test.mjs` | c9347aa | U2-create |
| `ravintio-north-star/.gitignore` | c9347aa | U3-ignores |
| `ravintio-north-star/setup.sh` | c9347aa | U3-ignores |
| `ravintio-north-star/setup.ps1` | c9347aa | U3-ignores |
| `.gitignore` | c9347aa | U3-ignores |
| `ravintio-north-star/component.yml` | e86d0f9 | U4-docs |
| `docs/architecture-overview.md` | e86d0f9 | U4-docs |

## Concurrency plan

The run speed is `standard`, so one agent runs the units in order.

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1-copy | none | `ravintio-north-star/skills/ravintio-orchestrator/references/`, `ravintio-north-star/skills/ravintio-implement/`, `ravintio-north-star/skills/ravintio-validate-and-accept/`, `ravintio-north-star/tests/housekeeping.test.mjs`, `.claude/skills/` | 1 | Standard speed runs one unit at a time | `tests/housekeeping.test.mjs` |
| U2-create | U1-copy | `ravintio-north-star/skills/ravintio-ship/`, `ravintio-north-star/hooks/enforcement/merge-guard.mjs`, `ravintio-north-star/standards/hook-enforcement.md`, `ravintio-north-star/tests/`, `.claude/` | 2 | Shares the test file with U1-copy | `tests/housekeeping.test.mjs` |
| U3-ignores | U2-create | `ravintio-north-star/.gitignore`, `ravintio-north-star/setup.sh`, `ravintio-north-star/setup.ps1`, `.gitignore`, `ravintio-north-star/tests/housekeeping.test.mjs` | 3 | Shares the test file with U2-create | `tests/housekeeping.test.mjs` |
| U4-docs | U3-ignores | `ravintio-north-star/component.yml`, `docs/architecture-overview.md` | 4 | Living docs must describe the finished change | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | `.claude/` stays gitignored | The copy step stages the copies. The tree diff still holds. |

## Open Questions

None. ADR-0018 settles the choices.
