# Build report - 0000021-lease-push-test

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

- One agent ran every phase inline at the standard speed. U2-docs depended on U1-reset.

## Self-corrections

- P1: the consistency check found 4 criteria in REQ-001. The agent moved AC-4 to a new REQ-002. Avoidable: count criteria while drafting.

## Stops

Stops: none. Rework: none.

## Inherited failures

Inherited failures: none

## Suggestions

- P2: the live host run of the script comes after the squash. The post-squash step reports the path it took.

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
| docs | inline | 1 | 0 |
