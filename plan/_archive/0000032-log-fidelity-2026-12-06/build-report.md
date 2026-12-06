# Build report - 0000032-log-fidelity

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 37 | 0 |
| P1 Plan | 0 | primary | 0 | 48 | 0 |
| P2 Implement | 0 | primary | 3 | 207 | 0 |
| P3 Validate and Accept | 0 | primary | 1 | 75 | 0 |
| P4 Ship | 0 | primary | 0 | 36 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

## Parallelism

- One agent ran every phase inline at the standard speed. U2-marks reused the U1-seconds test file, so the units ran in order.

## Self-corrections

- P2: the plan's archived-log test could not pass, because check 6 reads git history. Avoidable: run a planned check on real inputs in P1.
- P2: the docs ship check found the overview and the decisions index short of the change. Avoidable: check the docs manifest triggers in P1.

## Stops

Stops: none. Rework: none.

## Inherited failures

Inherited failures: none

## Suggestions

- P0: write the build log from the pack template, so a template change reaches the next run with no hand edit. Backlog 0000034 covers a phase block script.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 0 | 2 | ok |
| `Blocked:` stops | 0 | 1 | ok |
| Mid-pipeline design changes | 0 | 1 | ok |
| Human corrections at gates | 0 | 2 | ok |
| Longest CI run (seconds) | not measured | 420 | ok |

Breaches: 0. The gate reports and does not block. Counts come from marker lines only.

## Dispatch by class and tier

| Class | Tier | Units | Rework |
|-------|------|-------|--------|
| code | inline | 2 | 0 |
| docs | inline | 1 | 0 |
