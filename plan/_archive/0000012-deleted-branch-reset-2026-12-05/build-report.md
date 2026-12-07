# Build report - 0000012-deleted-branch-reset

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Parallel batches |
|-------|--------|------------|------------------|------------------|
| P0 Discovery | 0 | primary | 0 | 0 |
| P1 Plan | 0 | primary | 0 | 0 |
| P2 Implement | 0 | primary | 0 | 0 |
| P3 Validate and Accept | 0 | primary | 0 | 0 |
| P4 Ship | 0 | primary | 0 | 0 |

- Each phase took under one minute, so each wall clock reads 0. The P4 time covers Steps 1 to 3 only.

## Parallelism

- One agent ran every phase inline at the standard speed. U2-docs depended on U1-reset, so no batch held two units.

## Self-corrections

- P0: the prose check flagged two long sentences in the design before the commit. Avoidable: shorter lines in list items.
- P2: the prose check flagged one long sentence in the ADR-0008 revision before the commit. Avoidable in the same way.

## Stops

Stops: none. Rework: none.

## Inherited failures

Inherited failures: none

## Suggestions

- P3: the lease path can't run live on this host, because CI deletes every merged branch. A later test could drive Step 5 against a local bare remote.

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
