# Feature Brief - Run metrics

## Business Goal

Two build-log metrics read wrong. The P4 time stops before most of ship, and a rework never maps to its unit. Each build report should show true numbers.

## Features

- F-001 (backlog 0000015): after the squash, a new script moves the P4 `End` to the merge time. It also updates the P4 `Wall clock` and the `Total wall clock`.
- F-002 (backlog 0000016): a `Rework:` line may name its unit, as in `Rework: REQ-002 (U2-metrics): {reason}`. The metrics script maps it to that unit's class and tier.

## Waves

One wave.

## Target Architecture

### Components

- `ravintio-north-star`: a new `scripts/build-log-close.mjs`, `scripts/workflow-metrics.mjs`, the north-star skill Step 5, ship Step 3, `ravintio-implement`, `ravintio-validate-and-accept`, and the governance standard.

### Data Ownership

No data changes.

### Integration Points

None.

## Stack

Node 22 scripts, Markdown skills, `node:test`.

## Scope Boundaries

### In Scope

- The close script and its call in Step 5 item 8.
- The unit form of the `Rework:` line and its mapping.

### Out of Scope

- Backlog 0000017, 0000018, and 0000019.
- Changes to `build-log-check.mjs` rules.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- 0 new suite failures against the baseline.

## Constraints and Assumptions

### Constraints

- None from the north star.

### Assumptions

- The archived build log keeps one P4 block and one Summary table. If wrong, the script exits 2 and changes nothing.

## Scenario Paths

1. Happy path: after the squash, the script sets P4 `End` to the merge time and the log still passes `build-log-check`.
2. First-run path: a log with no Summary table exits 2.
3. Error path: an end time before the P4 start exits 2 and changes nothing.
4. Cross-session continuity: the change lands in the post-squash commit, so a later session reads the full time.

## Acceptance Criteria

- AC-1: `build-log-close.mjs` sets the P4 `End`, the P4 `Wall clock`, and the `Total wall clock` from a given end time.
- AC-2: North-star Step 5 item 8 runs the script with the merge time.
- AC-3: A `Rework:` line that names a unit counts toward that unit's class and tier.
- AC-4: A `Rework:` line with no unit keeps the REQ-id rule.
