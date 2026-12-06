# Build report - 0000014-pack-housekeeping

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Parallel batches |
|-------|--------|------------|------------------|------------------|
| P0 Discovery | 0 | primary | 0 | 0 |
| P1 Plan | 0 | primary | 1 | 0 |
| P2 Implement | 0 | primary | 2 | 0 |
| P3 Validate and Accept | 0 | primary | 1 | 0 |
| P4 Ship | 0 | primary | 0 | 0 |

- The P4 time covers Steps 1 to 3 only. The RED reruns came after it.

## Parallelism

- One agent ran every phase inline at the standard speed. U1-copy to U3-ignores share one test file, so they ran in order.

## Self-corrections

- P1: the prose check flagged a long sentence and a blocklist word in ADR-0018. Avoidable: shorter context lines.
- P2: the new P2 docs ship check found a change-word breach. Avoidable: it is the check doing its job.
- P3: the prose check flagged two passive phrases in the reports. Avoidable: active verbs from the start.
- P4: build-log-check flagged three RED markers at one time. The agent wrote the three tests in one edit. Avoidable: one test per cycle, as `ravintio-implement` says.

## Stops

Stops: none. Rework: none.

## Inherited failures

Inherited failures: none

## Suggestions

- P2: write each requirement test in its own cycle, even for text-only units.
- P4: the P4 wall clock ends at the summary, so it misses the archive and the PR.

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
| content | inline | 3 | 0 |
| docs | inline | 1 | 0 |
