# Build report - 0000001-core-api-skeleton

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 51 | 0 |
| P1 Plan | 0 | primary | 1 | 62 | 0 |
| P2 Implement | 0 | primary | 2 | 147 | 0 |
| P3 Validate and Accept | 0 | primary | 0 | 41 | 0 |
| P4 Ship | 0 | primary | 0 | 5 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

## Parallelism

- One agent ran every phase inline at the standard speed. U1 to U3 share the service files, so they ran in order.

## Self-corrections

- P2: a mistyped `RED U4-docs` mark. Avoidable: read the unit list before each mark.

## Stops

Stops: none. Rework: none.

## Inherited failures

Inherited failures: none

## Suggestions

- P2: U2's spec test needed the list route from U3. Order units by route, not by concern, when a test spans routes.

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
| code | inline | 4 | 0 |
| docs | inline | 1 | 0 |
