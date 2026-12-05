# Execution Plan - ravintio-north-star

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-zero/skills/ravintio-plan/SKILL.md)
**Feature:** 0000001-ravintio-north-star
**Version:** 0.1.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| None | plan | No inbox skill applies |

## Functional Requirements Directory

Each file follows the [Requirement Template](../../ravintio-zero/templates/requirement.template.md).

| File | Requirement |
|------|------------|
| [req-001-north-star.md](requirements/req-001-north-star.md) | North star template and the one question |
| [req-002-roadmap.md](requirements/req-002-roadmap.md) | Roadmap template and upkeep |
| [req-003-self-confirmed-discovery.md](requirements/req-003-self-confirmed-discovery.md) | Agent confirmation and no human gates |
| [req-004-decision-records.md](requirements/req-004-decision-records.md) | `Decided by` field in every ADR |
| [req-005-agent-merge.md](requirements/req-005-agent-merge.md) | Exact squash-merge allowlist and session branches |
| [req-006-continuous-loop.md](requirements/req-006-continuous-loop.md) | North-star skill, resume finding, and loop end |
| [req-007-risk-stops.md](requirements/req-007-risk-stops.md) | Exception stops and Hard Limits 3 and 4 |
| [req-008-rename.md](requirements/req-008-rename.md) | Pack folder move |
| [req-009-pack-tests.md](requirements/req-009-pack-tests.md) | `node:test` suite |
| [req-010-housekeeping.md](requirements/req-010-housekeeping.md) | Setup prose and product template |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Performance | Pack test suite time | under 60 s | wall clock of `node --test "ravintio-north-star/tests/*.test.mjs"` |
| NFR-002 | Performance | Guard latency | under 1 s per hook call | timing assertion in the `merge-guard` tests |
| NFR-003 | Security | Merge safety | 0 merges allowed outside the two exact shapes | near-miss cases in the `merge-guard` tests |

## API Summary

Not applicable. The feature builds no HTTP API. The only external interface is the GitHub REST API, which the pack calls and does not define.

## Data Model Summary

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| North star (`plan/north-star.md`) | ravintio-north-star | goal, limits, quality bar, speed, status | one per repo |
| Roadmap (`plan/roadmap.md`) | ravintio-north-star | order, feature id, title, status, PR | rows map to feature ids |
| Final report (`plan/north-star-report.md`) | ravintio-north-star | shipped features, PRs, ADRs, stops | one per achieved north star |

## Component Interactions

```mermaid
flowchart LR
    NS[north-star skill] -->|picks row| O[orchestrator P0]
    O -->|routes| P[plan, implement, validate]
    P --> S[ship]
    S -->|REST: create PR, read checks, squash-merge| GH[GitHub]
    S -->|merged| NS
```

## Test impact

The repo has no `tests/`, `test/`, or `__tests__/` folder before this run.

| Cause | Test | Unit |
|-------|------|------|
| Path move (`ravintio-zero/` to `ravintio-north-star/`) | none found | U1-rename |
| Path move in config and CI | `.github/workflows/ravintio.yml`, `.gitattributes`, `plan/feature-structure.md` | U1-rename |
| Hook change: `merge-guard` | none found in tests. Setup names it in `setup.sh` and `setup.ps1`. | U2-merge |
| Hook change: `gate-write`, `check-design` | none found in tests. Setup names them in `setup.sh`, `setup.ps1`, and `setup/claude-code.ps1`. | U5-checks |
| Hook change: `check-orchestrator-presence`, `auto-trigger-orchestrator` | none found in tests. Setup names them in `setup.sh` and `setup.ps1`. | U4-gates |
| Output change: resume-detect findings | none found | U5-checks |
| New test file | `node --test "ravintio-north-star/tests/*.test.mjs"` picks up each `*.test.mjs` file through the quoted glob. Node 22 does not expand a bare folder. | U2-merge, U5-checks |

## Branch-point reads

`origin/main` holds only the initial commit, so every pack file is new to it. The commits below come from the local feature branch.

| File | Commit read | Unit |
|------|-------------|------|
| `ravintio-zero/hooks/enforcement/merge-guard.mjs` | 74f2993 local | U2-merge |
| `ravintio-zero/scripts/check-pr-into-main.mjs` | 74f2993 local | U2-merge |
| `ravintio-zero/hooks/enforcement/check-design.mjs` | 250fb91 local | U5-checks |
| `ravintio-zero/hooks/enforcement/gate-write.mjs` | 250fb91 local | U5-checks |
| `ravintio-zero/scripts/resume-detect.mjs` | 74f2993 local | U5-checks |
| `ravintio-zero/scripts/consistency-check.mjs` | 250fb91 local | U5-checks |
| `ravintio-zero/templates/adr.template.md` | 250fb91 local | U5-checks |
| `ravintio-zero/templates/standard-boot.md` | 74f2993 local | U4-gates |
| `ravintio-zero/skills/ravintio-orchestrator/SKILL.md` | 74f2993 local | U4-gates |
| `ravintio-zero/skills/ravintio-ship/SKILL.md` | 74f2993 local | U4-gates |
| `ravintio-zero/templates/product.template.yml` | 250fb91 local | U6-housekeeping |
| `ravintio-zero/setup.sh` | 74f2993 local | U6-housekeeping |
| `ravintio-zero/setup.ps1` | 74f2993 local | U6-housekeeping |
| `ravintio-zero/component.yml` | 74f2993 local | U7-docs |
| `.github/workflows/ravintio.yml` | f3e81d8 local | U1-rename |
| `product.yml` | aee362f local | U7-docs |
| `ravintio-north-star/skills/ravintio-north-star/SKILL.md` | new | U3-skill |
| `ravintio-north-star/templates/north-star.template.md` | new | U3-skill |
| `ravintio-north-star/templates/roadmap.template.md` | new | U3-skill |
| `ravintio-north-star/templates/north-star-report.template.md` | new | U3-skill |
| `ravintio-north-star/README.md` | new | U7-docs |

## Concurrency plan

The run speed is `standard`, so one agent runs the units in order. The batches show which units could run at once.

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1-rename | none | `ravintio-north-star/`, `.github/workflows/ravintio.yml`, `.gitattributes`, `plan/feature-structure.md`, `.claude/` | 1 | Every later unit edits paths under the new folder | none |
| U2-merge | U1-rename | `ravintio-north-star/hooks/enforcement/merge-guard.mjs`, `ravintio-north-star/scripts/check-pr-into-main.mjs`, `ravintio-north-star/tests/merge-guard.test.mjs`, `ravintio-north-star/tests/check-pr-into-main.test.mjs` | 2 | none | none |
| U3-skill | U1-rename | `ravintio-north-star/skills/ravintio-north-star/`, `ravintio-north-star/templates/north-star.template.md`, `ravintio-north-star/templates/roadmap.template.md`, `ravintio-north-star/templates/north-star-report.template.md` | 2 | none | none |
| U5-checks | U1-rename | `ravintio-north-star/hooks/enforcement/check-design.mjs`, `ravintio-north-star/hooks/enforcement/gate-write.mjs`, `ravintio-north-star/scripts/resume-detect.mjs`, `ravintio-north-star/scripts/consistency-check.mjs`, `ravintio-north-star/templates/adr.template.md`, `ravintio-north-star/tests/checks.test.mjs` | 2 | none | none |
| U6-housekeeping | U1-rename | `ravintio-north-star/setup.sh`, `ravintio-north-star/setup.ps1`, `ravintio-north-star/templates/product.template.yml` | 2 | none | none |
| U4-gates | U3-skill, U5-checks | `ravintio-north-star/skills/ravintio-orchestrator/`, `ravintio-north-star/skills/ravintio-plan/`, `ravintio-north-star/skills/ravintio-implement/`, `ravintio-north-star/skills/ravintio-validate-and-accept/`, `ravintio-north-star/skills/ravintio-ship/`, `ravintio-north-star/templates/standard-boot.md`, `ravintio-north-star/standards/` | 3 | The skills name the new skill, templates, and check lines | none |
| U7-docs | U2-merge, U4-gates, U6-housekeeping | `docs/manifest/README.md`, `docs/adr/`, `ravintio-north-star/README.md`, `ravintio-north-star/docs/`, `ravintio-north-star/component.yml`, `ravintio-north-star/getting-started.md`, `ravintio-north-star/pipeline-reference.md`, `product.yml`, `README.md` | 4 | Living docs must describe the finished pack | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | GitHub Actions runs `ravintio.yml` on PRs into `main` | Green CI never arrives |
| A-002 | The host's GitHub token can merge PRs | The first merge stops the loop |
| A-003 | The host lets the session force-push its own branch with a lease | The branch reset fails |

## Open Questions

None. The agent settles open choices through ADR-0001 to ADR-0010.
