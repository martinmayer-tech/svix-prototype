# Build report - 0000029-ci-pack-tests

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Parallel batches |
|-------|--------|------------|------------------|------------------|
| P0 Discovery | 0 | primary | 0 | 0 |
| P1 Plan | 0 | primary | 0 | 0 |
| P2 Implement | 0 | primary | 1 | 0 |
| P3 Validate and Accept | 0 | primary | 0 | 0 |
| P4 Ship | 0 | primary | 0 | 0 |

- The P4 time is provisional. The post-squash commit closes it with `build-log-close.mjs`.
- Four of five phases read 0 minutes. Backlog 0000027 covers it.

## Parallelism

- One agent ran every phase inline at the standard speed. Two units share one test file, so they ran in order.

## Self-corrections

- P2: the docs ship check found the decisions index short of ADR-0023 and ADR-0024. Avoidable: add the index row with the ADR.
- P4: the ADR counter still read 0023. Avoidable: reserve each ADR number before the write, as the plan skill says.

## Stops

Stops: none. Rework: none.

## Inherited failures

Inherited failures: none

## Suggestions

- P1: open the phase block before the first artifact write. The P1 block in this run opened after the writes.
- P4: AC-4 depends on the PR check run. Ship reads it before the squash.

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
