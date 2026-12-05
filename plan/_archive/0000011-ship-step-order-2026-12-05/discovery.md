---
title: "Discovery - 0000011-ship-step-order"
summary: "Raw discovery-pass findings: what the orchestrator knew before the self-check began."
---
# Discovery - 0000011-ship-step-order

> Created at the start of discovery (P0), before the first self-check answer, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the audit trail in `build-log.md`.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/ holds 0000001 and 0000003` |
| Git pre-flight | `Branch ccr-fecc8ded-5vh61h, clean, HEAD 6706915, on origin/main e7d73ff. The host allows pushes to this branch only.` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard iterative

- Repo instructions: None. `ravintio-overrides/` does not exist.
- Version baseline: `0.2.0` from `product.yml`.
- Backlog: 0000004 and 0000006 belong to this row. Six entries wait for later rows.
- Baseline: 84 tests, 0 failures.

## Pack findings that bear on this run

- `ravintio-ship` Step 4 archives `plan/current/`. Step 6 then runs `version-files.mjs set`, which writes `product.yml`. `gate-write` blocks it with no design.
- The ship fast batch runs Step 5 and Step 6 together after Step 4.
- Rule `shp-ci-duration-marker` names `gh run view` and the impossible order "before Step 5".
- Rule `rm-ship-option1-capture` updates the changelog after the PR exists. That commit starts CI again.
- `workflow-metrics.mjs:205` prints `0` for the CI row when no marker exists. It reads as a measured value.
- North-star skill Step 5 item 8 already writes one post-merge commit with the `Merged:` line.
- `pipeline-reference.md` lists the ship order as archive, assessment, then version and PR.
- `orchestrator-run-speed.md` names Ship Step 8 for the sentinel cleanup. Step 8 keeps its number.
