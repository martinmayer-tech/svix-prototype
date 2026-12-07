# Build report - 0000003-kafka-to-svix

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 3 | 212 | 0 |
| P1 Plan | 0 | primary | 0 | 40 | 0 |
| P2 Implement | 0 | primary | 12 | 729 | 0 |
| P3 Validate and Accept | 0 | primary | 1 | 67 | 0 |
| P4 Ship | 0 | primary | 0 | 0 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

## Parallelism

- One agent ran every phase inline at the standard speed. Each unit needed the one before it.

## Self-corrections

- P2: the Svix SDK lists messages and event types without content by default. Avoidable: read the list options first.
- P2: the SDK has `eventType.upsert`, not `update`. Avoidable: read the class methods first.
- P2: `design.md` lacked `tests/`, so `gate-write` blocked the stack test. Avoidable: check unit paths against the design at P1.

## Stops

Stops: none. Rework: none.

## Inherited failures

Inherited failures: none

## Suggestions

- P2: the first `npm install -w` into a new workspace saved no dependencies, twice now. Run it twice, or create the workspace with `npm init -w` first.
- P1: `consistency-check` could compare execution-plan unit paths with the design's component paths.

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
