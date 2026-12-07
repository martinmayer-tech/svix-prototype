---
title: "Discovery - 0000022-review-skills"
summary: "Raw discovery-pass findings: what the orchestrator knew before the self-check began."
---
# Discovery - 0000022-review-skills

> Created at the start of discovery (P0), before the first self-check answer, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the audit trail in `build-log.md`.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/ holds eight runs` |
| Git pre-flight | `Branch ccr-fecc8ded-5vh61h on origin/main fc08561 plus the PR 13 records.` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard iterative

- Repo instructions: None.
- Version baseline: `0.8.0` from `product.yml`.
- Backlog: 0000018 and 0000019 belong to this row. No other entry is open.
- Baseline: 112 tests, 0 failures.

## Pack findings that bear on this run

- The pack has ten skills. None reviews a run against the pack rules.
- `templates/north-star-report.template.md` holds the repo record for loop end. It has no flow chart, live evidence, departures, or unverified criteria.
- Two hand-written reports exist: `workflow-review-0000003.md` and `north-star-review-backlog-report.md`. Both used the build logs, build reports, ADRs, CI markers, and backlog.
- Setup copies every folder under `skills/` to `.claude/skills/` and lists it in `.ravintio-manifest`.
- `component.yml` and `pipeline-reference.md` list the skills by name.
