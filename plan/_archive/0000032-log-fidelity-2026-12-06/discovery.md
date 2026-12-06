---
title: "Discovery - 0000032-log-fidelity"
summary: "Raw discovery-pass findings: what the orchestrator knew before the self-check began."
---
# Discovery - 0000032-log-fidelity

> Created at the start of discovery (P0), before the first self-check answer, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the audit trail in `build-log.md`.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/ holds twelve runs` |
| Git pre-flight | `Branch ccr-fecc8ded-5vh61h on origin/main ccd6bca plus the PR 18 records.` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard iterative

- Repo instructions: None.
- Version baseline: `0.12.0` from `product.yml`.
- Backlog: 0000027 and 0000028 belong to this row. 0000033 is open and outside the north star.
- Baseline: 132 tests, 0 failures.

## Pack findings that bear on this run

- `build-log-check.mjs` requires a whole-minute `Wall clock` within one minute of End minus Start.
- `build-log-close.mjs` sets the P4 `Wall clock` and the Summary `Total wall clock` in minutes.
- `templates/build-log.template.md` has one `Wall clock` row per block and no seconds row.
- In the last nine runs, most P0, P1, and P3 blocks read 0 minutes.
- `build-log-mark.mjs` writes RED, GREEN, and Done with the current second. It checks that an inline or docs unit has RED and GREEN before Done. It does not check their times.
- The rule against three markers at one time appears only in the workflow review skill.
- No pack test runs `build-log-mark.mjs`.
- No pack script opens or closes a phase block. The agent filed backlog 0000034 for it.
