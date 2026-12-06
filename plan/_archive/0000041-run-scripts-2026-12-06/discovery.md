---
title: "Discovery - 0000041-run-scripts"
summary: "Raw discovery-pass findings: what the orchestrator knew before the self-check began."
---
# Discovery - 0000041-run-scripts

> Created at the start of discovery (P0), before the first self-check answer, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the audit trail in `build-log.md`.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/ holds sixteen runs` |
| Git pre-flight | `Branch ccr-fecc8ded-5vh61h on origin/main 7ca8dd4 plus the PR 24 records.` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard iterative

- Repo instructions: None.
- Version baseline: `0.16.0` from `product.yml`.
- Backlog: 0000038 belongs to this row. 0000039 belongs to row 17.
- Baseline: 153 tests, 0 failures.

## Pack findings that bear on this run

- P0 start rule `p0-start-baseline` starts the baseline before any P0 artifact. Rule `p0-start-build-log` opens the P0 block before any discovery work. So the baseline runs before the block opens, and a short P0 reads near 0 seconds.
- The agent sets the roadmap row to `active` with `sed` and writes the three sentinels with `echo` in each run.
- Ship Step 5 copies `plan/current/` and deletes it by hand. Step 6 has the agent type the build report phase table. Step 8 deletes the sentinels by hand.
- The 0000035 build report shows P4 at 6 seconds, and its closed log shows 60, because ship writes the report before the squash.
- The build-log template still says to copy and fill in each block by hand.
- Ship rule `shp-pr-attribution-check` runs `check-attribution.mjs` on the PR body. The agent did not run it for PR 16 to PR 24, and those bodies held a footer that the check flags.
