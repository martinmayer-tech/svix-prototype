# Build report - 0000005-partner-portal

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 66 | 0 |
| P1 Plan | 0 | primary | 0 | 43 | 0 |
| P2 Implement | 0 | primary | 10 | 616 | 0 |
| P3 Validate and Accept | 0 | primary | 2 | 126 | 0 |
| P4 Ship | 0 | primary | 0 | 7 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

## Parallelism

- One agent ran every phase inline at the standard speed. Each unit needed the one before it.

## Self-corrections

- P2: the server entry was missing from U1. Avoidable: list each entry point in the execution plan.
- P2: the browser `required` check blocked the empty-form test. Avoidable: test server checks with valid browser input.
- P2: a second `playwright-core` broke the types. Avoidable: run `npm ls` after adding a Playwright plugin.

## Stops

Stops: none. Rework: none.

## Inherited failures

Inherited failures: none

## Suggestions

- P1: list each runnable entry point of a new service as its own unit task.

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
