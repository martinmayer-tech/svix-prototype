# Build report - 0000036-park-rest-api

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 38 | 0 |
| P1 Plan | 0 | primary | 0 | 59 | 0 |
| P2 Implement | 0 | primary | 2 | 161 | 0 |
| P3 Validate and Accept | 0 | primary | 0 | 37 | 0 |
| P4 Ship | 0 | primary | 0 | 6 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.
- `build-log-phase.mjs` wrote every block of this log.

## Parallelism

- One agent ran every phase inline at the standard speed. U1-park and U2-rules share a test file, so they ran in order.

## Self-corrections

- P0: `build-log-phase.mjs init` crashed on a missing folder. Avoidable: test each new script from the state a real run starts in.
- P2: the docs ship check found the overview and the decisions index short of the change. Avoidable: plan both edits in the docs unit from P1.
- P2: one `git add` with a variable path tripped `block-forced-add`. The agent wrote literal paths.

## Stops

Stops: none. Rework: none.

## Inherited failures

Inherited failures: none

## Suggestions

- P2: write each new script's first test from the state a real run starts in, such as a missing `plan/current/`.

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
