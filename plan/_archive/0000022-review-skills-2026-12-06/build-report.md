# Build report - 0000022-review-skills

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

## Parallelism

- One agent ran every phase inline at the standard speed. Two units share one test file, so they ran in order.

## Self-corrections

- P0: the prose check flagged a passive phrase in the brief. Avoidable: name the actor first.

## Stops

Stops: none. Rework: none.

## Inherited failures

Inherited failures: none

## Suggestions

- P3: the workflow review skill has no real run yet. Its first use will show whether the eight checks fit.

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
| content | inline | 2 | 0 |
| docs | inline | 1 | 0 |
