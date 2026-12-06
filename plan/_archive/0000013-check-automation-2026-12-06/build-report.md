# Build report - 0000013-check-automation

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Parallel batches |
|-------|--------|------------|------------------|------------------|
| P0 Discovery | 0 | primary | 1 | 0 |
| P1 Plan | 0 | primary | 1 | 0 |
| P2 Implement | 0 | primary | 1 | 0 |
| P3 Validate and Accept | 0 | primary | 0 | 0 |
| P4 Ship | 0 | primary | 0 | 0 |

- The P4 time covers Steps 1 to 3 only.

## Parallelism

- One agent ran every phase inline at the standard speed. The three units ran in order, because two of them write `.claude/skills/`.

## Self-corrections

- P0: the prose check flagged one long sentence in the design before the commit. Avoidable: shorter user stories.
- P3: the prose check flagged one long sentence in the P3 test step before the commit. Avoidable in the same way.

## Stops

Stops: none. Rework: none.

## Inherited failures

Inherited failures: none

## Suggestions

- P4: the P4 wall clock ends at the summary, so it misses the archive and the PR. A later change could close P4 after the PR.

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
| content | inline | 1 | 0 |
| docs | inline | 1 | 0 |
