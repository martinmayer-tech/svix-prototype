---
title: "Discovery - 0000035-phase-block-script"
summary: "Raw discovery-pass findings: what the orchestrator knew before the self-check began."
---
# Discovery - 0000035-phase-block-script

> Created at the start of discovery (P0), before the first self-check answer, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the audit trail in `build-log.md`.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/ holds thirteen runs` |
| Git pre-flight | `Branch ccr-fecc8ded-5vh61h on origin/main 2812377.` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard iterative

- Repo instructions: None.
- Version baseline: `0.13.0` from `product.yml`.
- Backlog: 0000034 belongs to this row. 0000033 belongs to row 14.
- Baseline: 137 tests, 0 failures.

## Pack findings that bear on this run

- Rules `p0-start-build-log`, `phase-build-log-first`, and `phase-close-block` describe the log header and phase blocks in prose.
- Ship Step 3 describes the Summary table in prose.
- The agent wrote four scratchpad helpers for this work: the header, open and close, a log line, and the Summary. A new session loses them.
- `build-log-mark.mjs` writes unit markers only. `build-log-close.mjs` resets P4 after the squash.
- `build-log-check.mjs` checks the header, each block, the phase order, the times, and the Summary.
- `RAVINTIO_MARK_CLOCK` already sets the marker time for tests.
