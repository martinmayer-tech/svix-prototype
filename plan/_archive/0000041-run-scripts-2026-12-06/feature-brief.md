# Feature Brief - Run scripts

## Business Goal

The agent runs the P0 start and the P4 archive by hand in every run. Hand steps put the baseline before the P0 block, and a typed phase table can disagree with the log.

## Features

- F-001 (backlog 0000038): `scripts/run-start.mjs` sets the roadmap row to `active`, writes the sentinels, creates the build log, and opens the P0 block. The baseline runs after it.
- F-002 (backlog 0000038): `scripts/run-archive.mjs` checks the log and writes the build report phase table from it. It then archives `plan/current/`, appends the workflow metrics, and removes the sentinels.
- F-003: the P0 start rules, ship Steps 5, 6, and 8, and the build-log template name the scripts.

## Waves

One wave.

## Target Architecture

### Components

- `ravintio-north-star`: two new scripts, their tests, the P0 start reference, the ship skill, and the build-log template.

### Data Ownership

No data changes.

### Integration Points

None.

## Stack

Node.js ES modules, Markdown, `node:test`.

## Scope Boundaries

### In Scope

- The two scripts and the rules that name them.

### Out of Scope

- Git commits. The agent commits the scripts' output with literal paths.
- The baseline run itself, which can run long in the background.

### Deferred

- None.

## Non-Functional Requirements

- 0 new suite failures against the baseline.
- A refusal exits 2 and changes no file.

## Constraints and Assumptions

### Constraints

- The scripts never run `git add` or `git commit`.

### Assumptions

- The roadmap keeps its table and change-log shape. If wrong, `run-start.mjs` refuses and the agent sets the row by hand.

## Scenario Paths

1. Happy path: `run-start.mjs` starts a run, and `run-archive.mjs` archives it with a generated phase table.
2. First-run path: no `plan/current/` exists, and `run-start.mjs` creates it.
3. Error path: another row is `active`, or the log check fails, so the script exits 2 with no change.
4. Cross-session continuity: the scripts live in the pack, so a new session has them.

## Acceptance Criteria

- AC-1: `run-start.mjs` sets the row and its change-log line, writes the three sentinels, and opens the P0 block. It refuses an existing `plan/current/`, a missing row, or another active row.
- AC-2: `run-archive.mjs` writes the phase table from the log, copies the run to the archive, appends the metrics, and removes `plan/current/` and the sentinels. It refuses a log that fails the check.
- AC-3: The P0 start rules, ship Steps 5, 6, and 8, and the build-log template name the scripts.
