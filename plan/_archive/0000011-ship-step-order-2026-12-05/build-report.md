# Build report - 0000011-ship-step-order

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Parallel batches |
|-------|--------|------------|------------------|------------------|
| P0 Discovery | 0 | primary | 0 | 0 |
| P1 Plan | 0 | primary | 1 | 0 |
| P2 Implement | 0 | primary | 1 | 0 |
| P3 Validate and Accept | 0 | primary | 0 | 0 |
| P4 Ship | 0 | primary | 0 | 0 |

- The P4 wall clock covers Steps 1 to 3 only. The summary closes P4 before the version step, the archive, and the PR.

## Parallelism

- One agent ran every phase inline at the standard speed. The execution plan put each unit in its own batch, because U2 shared the new test file with U1.

## Self-corrections

- P0: the prose check blocked one build-log commit for a 26-word sentence. Avoidable: the agent now runs `prose-check.mjs check --files` before each record commit.
- P1: the consistency check flagged a unit alone in its batch with no sequential reason. Avoidable: fill the reason when a plan has one unit per batch.
- P3: the REST runs call returned two runs per PR head. Step 5 item 8 now names the earliest run. Not avoidable from the backlog text. A live call found it.

## Stops

- Rework: REQ-002, once. The run choice fix above. `workflow-metrics.mjs` lists it as unclassified, because the `Rework:` line names a requirement and not a unit.

## Inherited failures

Inherited failures: none

## Suggestions

- P4: the summary step closes P4 early, so the P4 time misses the archive and PR steps. A later feature could move the summary after Step 10.
- Ship ran under the new order in this run. Step 4 wrote `product.yml` with no `gate-write` block.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 1 (REQ-002) | 2 | ok |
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
| unclassified | unclassified | 0 | 1 |
