# Build report - 0000042-park-dry-run

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 56 | 0 |
| P1 Plan | 0 | primary | 0 | 45 | 0 |
| P2 Implement | 0 | primary | 1 | 100 | 0 |
| P3 Validate and Accept | 0 | primary | 0 | 52 | 0 |
| P4 Ship | 0 | primary | 0 | 4 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

## Parallelism

- One agent ran every phase inline at the standard speed. U1 to U3 share `tests/park.test.mjs`, so they ran in order.

## Self-corrections

- P2: the first park dry-run test fixture held stray setup lines. The agent removed them before RED. Avoidable: write the fixture from the existing park test first.

## Stops

Stops: none. Rework: none.

## Inherited failures

Inherited failures: none

## Suggestions

- P0: `run-start.mjs` started this run with no hand step, and P0 timed the baseline.
- P3: the create call still has no live run. A sandbox repo would let a later run raise and close a real chore PR.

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
