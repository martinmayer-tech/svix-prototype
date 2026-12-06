---
title: "Discovery - 0000020-run-metrics"
summary: "Raw discovery-pass findings: what the orchestrator knew before the self-check began."
---
# Discovery - 0000020-run-metrics

> Created at the start of discovery (P0), before the first self-check answer, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the audit trail in `build-log.md`.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/ holds six runs` |
| Git pre-flight | `Branch ccr-fecc8ded-5vh61h on origin/main 4775e94 plus the roadmap commits.` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard iterative

- Repo instructions: None.
- Version baseline: `0.6.0` from `product.yml`.
- Backlog: 0000015 and 0000016 belong to this row. Three entries wait for rows 7 and 8.
- Baseline: 102 tests, 0 failures.

## Pack findings that bear on this run

- Ship Step 3 fills the P4 `End`, `Wall clock`, and `Total wall clock` rows. The version bump, archive, build report, sentinels, PR, and CI all come later.
- `build-log-check.mjs` needs a filled `End` and `Total wall clock` before the archive. So Step 3 can't leave them blank.
- North-star Step 5 item 8 already edits the archived build log after the squash. It appends the `CI duration` and `Merged` lines.
- `workflow-metrics.mjs` maps a `Rework: REQ-{nnn}` line to the last classified `Done:` line that names the same REQ id. Unit names such as `U1-tap` hold no REQ id, so each rework counts as `unclassified`.
- The `Rework:` format appears in `ravintio-implement`, `ravintio-validate-and-accept`, and the workflow governance standard.
