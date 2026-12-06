# Build report - 0000041-run-scripts

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 47 | 0 |
| P1 Plan | 0 | primary | 0 | 46 | 0 |
| P2 Implement | 0 | primary | 5 | 315 | 0 |
| P3 Validate and Accept | 0 | primary | 0 | 54 | 0 |
| P4 Ship | 0 | primary | 0 | 18 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

## Parallelism

- One agent ran every phase inline at the standard speed. U1 to U3 share one test file, so they ran in order.

## Self-corrections

- P2: the first block slice in `run-archive.mjs` cut at its own heading, so every phase read `not recorded`. Avoidable: a test on one block ran before the full report.

## Stops

Stops: none. Rework: none.

## Inherited failures

Inherited failures: none

## Suggestions

- P0: this is the last run started by hand. The next run starts with `run-start.mjs`, so P0 times the baseline.
- P4: the agent ran no attribution check on PR 16 to PR 24. Ship runs `check-attribution.mjs` on each body from PR 25 on.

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
| docs | inline | 2 | 0 |
