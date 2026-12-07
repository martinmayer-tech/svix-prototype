# Build report - 0000002-observability

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 40 | 0 |
| P1 Plan | 0 | primary | 0 | 30 | 0 |
| P2 Implement | 0 | primary | 9 | 559 | 0 |
| P3 Validate and Accept | 0 | primary | 1 | 62 | 0 |
| P4 Ship | 0 | primary | 0 | 23 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

## Parallelism

- One agent ran every phase inline at the standard speed. Each unit needed the one before it.

## Self-corrections

- P2: the log processor in SDK 0.302.0 takes an options object. Avoidable: read the type file before the first call.

## Stops

Stops: none. Rework: none.

## Inherited failures

Inherited failures: none

## Suggestions

- P2: a shared live-query helper for OpenObserve would let later features check traces in a script.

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
| code | inline | 3 | 0 |
| docs | inline | 1 | 0 |
