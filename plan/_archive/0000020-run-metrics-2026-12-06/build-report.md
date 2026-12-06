# Build report - 0000020-run-metrics

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Parallel batches |
|-------|--------|------------|------------------|------------------|
| P0 Discovery | 0 | primary | 0 | 0 |
| P1 Plan | 0 | primary | 1 | 0 |
| P2 Implement | 0 | primary | 1 | 0 |
| P3 Validate and Accept | 0 | primary | 1 | 0 |
| P4 Ship | 0 | primary | 0 | 0 |

- The P4 time is provisional. The post-squash commit closes it with the new script, for the first time live.

## Parallelism

- One agent ran every phase inline at the standard speed. Two units share one test file, so they ran in order.

## Self-corrections

- P0: the prose check flagged one long sentence in the design. Avoidable: shorter user stories.
- P3: `merge-guard` blocked a read of `merged_at`. Step 5 named the same field, so the agent changed it to `closed_at`. Not avoidable without a live call.
- P3: the same block stopped the command that closed P2 and opened P3. The agent rebuilt both from the suite output time. Avoidable: keep each build-log step in its own command.

## Stops

Stops: none. Rework: REQ-001 (U1-close), once. Cause: the `merged_at` field name trips `merge-guard`.

## Inherited failures

Inherited failures: none

## Suggestions

- P3: run a read-only API call in its own command, apart from build-log writes.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 1 (REQ-001) | 2 | ok |
| `Blocked:` stops | 0 | 1 | ok |
| Mid-pipeline design changes | 0 | 1 | ok |
| Human corrections at gates | 0 | 2 | ok |
| Longest CI run (seconds) | not measured | 420 | ok |

Breaches: 0. The gate reports and does not block. Counts come from marker lines only.

## Dispatch by class and tier

| Class | Tier | Units | Rework |
|-------|------|-------|--------|
| code | inline | 2 | 1 |
| docs | inline | 1 | 0 |
