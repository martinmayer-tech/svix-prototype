# Execution Plan - ravintio-north-star

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000029-ci-pack-tests
**Version:** 0.10.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| None | plan | No inbox skill applies |

## Functional Requirements Directory

Each file follows the [Requirement Template](../../ravintio-north-star/templates/requirement.template.md).

| File | Requirement |
|------|------------|
| [req-001-pack-tests-job.md](requirements/req-001-pack-tests-job.md) | Add the `pack-tests` job to the pack workflow |
| [req-002-workflow-copy-and-live-run.md](requirements/req-002-workflow-copy-and-live-run.md) | Keep the repo copy identical and pass the job on this PR |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Reliability | Pack suite regressions | 0 new failures against `baseline-failures.md` | `node --test 'ravintio-north-star/tests/*.test.mjs'` |
| NFR-002 | Security | Job token scope | `contents: read` only | `tests/ci-pack-tests.test.mjs` |

## API Summary

Not applicable.

## Data Model Summary

Not applicable. No data changes.

## Component Interactions

```mermaid
flowchart LR
    PR[PR opened or updated] --> J[pack-tests job] --> T[node --test on the pack suite] --> C[check run]
    C --> M[agent squash after green CI]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New job | new `tests/ci-pack-tests.test.mjs` | U1-job |
| Repo copy | new identity test in `tests/ci-pack-tests.test.mjs` | U2-copy |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `ravintio-north-star/hooks/ravintio.yml` | c9347aa | U1-job |
| `ravintio-north-star/docs/main-ruleset.md` | c9347aa | U3-docs |
| `docs/architecture-overview.md` | 1289d2c | U3-docs |
| `ravintio-north-star/component.yml` | 1289d2c | U3-docs |

## Concurrency plan

The run speed is `standard`, so one agent runs the units in order.

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1-job | none | `ravintio-north-star/hooks/ravintio.yml`, `ravintio-north-star/tests/ci-pack-tests.test.mjs` | 1 | Standard speed runs one unit at a time | `tests/ci-pack-tests.test.mjs` |
| U2-copy | U1-job | `.github/workflows/ravintio.yml`, `ravintio-north-star/tests/ci-pack-tests.test.mjs` | 2 | Copies the U1-job file | `tests/ci-pack-tests.test.mjs` |
| U3-docs | U2-copy | `ravintio-north-star/docs/main-ruleset.md`, `docs/architecture-overview.md`, `ravintio-north-star/component.yml` | 3 | Living docs must describe the finished change | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | The runner's Node runs `node --test` with a file list | The job fails on this PR, and P3 fixes it |

## Open Questions

None. ADR-0024 settles the choices.
