# Build report - 0000035-phase-block-script

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 25 | 0 |
| P1 Plan | 0 | primary | 0 | 59 | 0 |
| P2 Implement | 0 | primary | 2 | 156 | 0 |
| P3 Validate and Accept | 0 | primary | 0 | 33 | 0 |
| P4 Ship | 0 | primary | 0 | 6 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

## Parallelism

- One agent ran every phase inline at the standard speed. U1-script and U2-rules share a test file, so they ran in order.

## Self-corrections

- P2: the template-row test cut the template at the table separator. Avoidable: run a new test against a known-good input before the code exists.
- P2: the docs ship check found the overview short of the change. Avoidable: plan the overview edit in the docs unit from P1.

## Stops

Stops: none. Rework: none.

## Inherited failures

Inherited failures: none

## Suggestions

- P1: list each living doc that the docs manifest triggers in the plan's docs unit.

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
| docs | inline | 2 | 0 |
