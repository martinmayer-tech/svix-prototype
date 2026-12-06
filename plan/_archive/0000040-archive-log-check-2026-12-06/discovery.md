---
title: "Discovery - 0000040-archive-log-check"
summary: "Raw discovery-pass findings: what the orchestrator knew before the self-check began."
---
# Discovery - 0000040-archive-log-check

> Created at the start of discovery (P0), before the first self-check answer, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the audit trail in `build-log.md`.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/ holds fifteen runs` |
| Git pre-flight | `Branch ccr-fecc8ded-5vh61h on origin/main 0efa76e plus the review backlog and the new north star.` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard iterative

- Repo instructions: None.
- Version baseline: `0.15.0` from `product.yml`.
- Backlog: 0000037 belongs to this row. 0000038 and 0000039 belong to rows 16 and 17.
- Baseline: 149 tests, 0 failures.

## Pack findings that bear on this run

- All 15 archived logs fail `build-log-check.mjs` on `main`. Every finding is an `Early Complete` line from check 13.
- Backlog 0000037 names check 6. The failing rule is check 13.
- Check 13 counts the first commit after the log's first commit that touches the phase paths. On `main`, the squash adds the archived log, so each later feature's commits count.
- Check 10 reads the same history. It compares a Start with a later commit, so it cannot fail there, but its result means nothing on `main`.
- All 15 archived logs hold a `Merged:` line.
