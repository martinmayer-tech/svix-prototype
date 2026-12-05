# Build report - 0000001-ravintio-north-star

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Parallel batches |
|-------|--------|------------|------------------|------------------|
| P0 Discovery | 0 | primary | 255 | 0 |
| P1 Plan | 0 | primary | 5 | 0 |
| P2 Implement | 0 | primary | 14 | 0 |
| P3 Validate and Accept | 1 | primary | 4 | 1 |
| P4 Ship | 0 | primary | 64 | 0 |

- The P0 time includes the human's design discussion and the change from a mode to a product.
- The P4 time includes two PR 1 stops, the waits for the human, and two reopens.

## Parallelism

- P3 ran the docs edit pass in one subagent beside the checks and the security review.
- P2 ran U1 to U7 inline in Concurrency plan order, at the standard speed.

## Self-corrections

- P4: `build-log-check.mjs` counted the P0 `product.yml` commit as P2 work. Avoidable: a check 10 test with a P0 file would have found it in P2.
- P4: CI rejected the footer that the host appends to each PR body. Not avoidable from the repo. The human agreed the ADR-0011 caveat.
- P4: the reopen moved the log back with `git mv`, and `build-log-check.mjs` lost the log's first commit. Avoidable: the lookup now follows renames.
- P4: CI failed on the backlog index. Setup never created it, and its generated sentence was passive. Avoidable: setup now creates the counter and the index, and the loop commits both at its first step.

## Stops

- Blocked: P4. CI check `validate-branch` failed on PR 1 because of the host footer. The human chose the caveat and the reopen.
- Stop: P4. CI check `validate-branch` failed on PR 1 because no commit held the backlog index. The build log records this stop as its last `Reopened:` line, so the metrics count one `Blocked:` stop.
- Rework: P4, three times. The two `build-log-check.mjs` fixes and the backlog fix above.

## Inherited failures

Inherited failures: none

## Suggestions

- P0: record the Wall clock as a whole number of minutes when the block closes. The P0 row read 6 until ship fixed it.
- P2: add a test for each build-log check that reads git history.
- P4: run `check-attribution.mjs` on the live PR body after the create call. The host footer appears only there.
- P4: run every CI step locally before the push, so one CI run finds each miss.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 0 | 2 | ok |
| `Blocked:` stops | 1 | 1 | ok |
| Mid-pipeline design changes | 0 | 1 | ok |
| Human corrections at gates | 0 | 2 | ok |
| Longest CI run (seconds) | 0 | 420 | ok |

Breaches: 0. The gate reports and does not block. Counts come from marker lines only.

## Dispatch by class and tier

| Class | Tier | Units | Rework |
|-------|------|-------|--------|
| code | inline | 6 | 0 |
| content | inline | 5 | 0 |
