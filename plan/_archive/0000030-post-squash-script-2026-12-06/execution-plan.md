# Execution Plan - ravintio-north-star

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000030-post-squash-script
**Version:** 0.11.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| None | plan | No inbox skill applies |

## Functional Requirements Directory

Each file follows the [Requirement Template](../../ravintio-north-star/templates/requirement.template.md).

| File | Requirement |
|------|------------|
| [req-001-ci-wait.md](requirements/req-001-ci-wait.md) | Add the CI wait script |
| [req-002-post-squash-records.md](requirements/req-002-post-squash-records.md) | Add the post-squash records script |
| [req-003-step-5-calls.md](requirements/req-003-step-5-calls.md) | Call both scripts from Step 5 |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Reliability | Pack suite regressions | 0 new failures against `baseline-failures.md` | `node --test 'ravintio-north-star/tests/*.test.mjs'` |
| NFR-002 | Reliability | No partial write | 0 changed files on a refusal | `tests/post-squash.test.mjs` |

## API Summary

The scripts read `repos/{owner}/{repo}/commits/{sha}/check-runs`, `repos/{owner}/{repo}/actions/runs?head_sha={sha}`, and `repos/{owner}/{repo}/pulls/{n}`.

## Data Model Summary

Not applicable. No data changes.

## Component Interactions

```mermaid
flowchart LR
    A[PR raised] --> W1[ci-wait.mjs checks] --> SQ[squash command]
    SQ --> W2[ci-wait.mjs close] --> BR[branch-reset.mjs] --> PS[post-squash.mjs] --> BC[build-log-close.mjs]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New wait script | new `tests/ci-wait.test.mjs` | U1-wait |
| New records script | new `tests/post-squash.test.mjs` | U2-records |
| Step 5 text | new test in `tests/post-squash.test.mjs`. `tests/north-star.test.mjs` and `tests/run-metrics.test.mjs` read Step 5 | U3-step5 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `ravintio-north-star/skills/ravintio-north-star/SKILL.md` | 1289d2c | U3-step5 |
| `ravintio-north-star/component.yml` | 6b90fb5 | U4-docs |
| `docs/architecture-overview.md` | 6b90fb5 | U4-docs |
| `ravintio-north-star/pipeline-reference.md` | 1289d2c | U4-docs |

## Concurrency plan

The run speed is `standard`, so one agent runs the units in order.

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1-wait | none | `ravintio-north-star/scripts/ci-wait.mjs`, `ravintio-north-star/tests/ci-wait.test.mjs` | 1 | Standard speed runs one unit at a time | none |
| U2-records | U1-wait | `ravintio-north-star/scripts/post-squash.mjs`, `ravintio-north-star/tests/post-squash.test.mjs` | 2 | Standard speed runs one unit at a time | none |
| U3-step5 | U2-records | `ravintio-north-star/skills/ravintio-north-star/SKILL.md`, `ravintio-north-star/tests/post-squash.test.mjs`, `.claude/skills/` | 3 | Names both scripts | `tests/post-squash.test.mjs` |
| U4-docs | U3-step5 | `ravintio-north-star/component.yml`, `docs/architecture-overview.md`, `ravintio-north-star/pipeline-reference.md` | 4 | Living docs must describe the finished change | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | `gh api` returns `closed_at` and the head runs | The script exits 2 and writes nothing |

## Open Questions

None. ADR-0025 settles the choices.
