# Build report - 0000001-ravintio-north-star

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Parallel batches |
|-------|--------|------------|------------------|------------------|
| P0 Discovery | 0 | primary | 255 | 0 |
| P1 Plan | 0 | primary | 5 | 0 |
| P2 Implement | 0 | primary | 14 | 0 |
| P3 Validate and Accept | 1 | primary | 4 | 1 |
| P4 Ship | 0 | primary | 1 | 0 |

- The P0 time includes the human's design discussion and the change from a mode to a product.
- The P4 time runs to the summary fill. The archive, PR, and merge come after it.

## Parallelism

- P3 ran the docs edit pass in one subagent beside the checks and the security review.
- P2 ran U1 to U7 inline in Concurrency plan order, at the standard speed.

## Self-corrections

- 1 in P4. `build-log-check.mjs` counted the P0 `product.yml` commit as P2 work. Avoidable: a test for check 10 with a P0 file would have found it in P2.

## Stops

- Stops: none
- Rework: P4. The check fix above.

## Inherited failures

Inherited failures: none

## Suggestions

- P0: record the Wall clock as a whole number of minutes when the block closes. The P0 row read 6 until ship fixed it.
- P2: add a test for each build-log check that reads git history.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 0 | 2 | ok |
| `Blocked:` stops | 0 | 1 | ok |
| Mid-pipeline design changes | 0 | 1 | ok |
| Human corrections at gates | 0 | 2 | ok |
| Longest CI run (seconds) | 0 | 420 | ok |

Breaches: 0. The gate reports and does not block. Counts come from marker lines only.

## Dispatch by class and tier

| Class | Tier | Units | Rework |
|-------|------|-------|--------|
| code | inline | 3 | 0 |
| content | inline | 5 | 0 |
