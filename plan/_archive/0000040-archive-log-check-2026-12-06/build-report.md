# Build report - 0000040-archive-log-check

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 1 | 0 |
| P1 Plan | 0 | primary | 0 | 39 | 0 |
| P2 Implement | 0 | primary | 1 | 63 | 0 |
| P3 Validate and Accept | 0 | primary | 0 | 22 | 0 |
| P4 Ship | 0 | primary | 0 | 11 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.
- P0 reads 1 second, because the baseline and the archive sweep ran before the block opened. Backlog 0000038 covers it.

## Parallelism

- One agent ran every phase inline at the standard speed. U1-skip and U2-docs share a test file, so they ran in order.

## Self-corrections

- P0: backlog 0000037 named check 6, and the failing rule was check 13. Avoidable: the workflow review quotes the failing check's number from the script header.

## Stops

Stops: none. Rework: none.

## Inherited failures

Inherited failures: none

## Suggestions

- P0: open the P0 block before the baseline runs. Backlog 0000038 covers a script for it.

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
| code | inline | 1 | 0 |
| docs | inline | 1 | 0 |
