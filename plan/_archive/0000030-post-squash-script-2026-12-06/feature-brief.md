# Feature Brief - Post-squash script

## Business Goal

The CI wait and the post-squash records run from helpers the agent writes in a scratchpad. A new session loses them, and the `Merged:` marker shows the record time, not the squash time.

## Features

- F-001 (backlog 0000024): a new `scripts/ci-wait.mjs`. It waits for the PR check runs, or for the close run, and exits by the result.
- F-002 (backlog 0000024): a new `scripts/post-squash.mjs`. It writes the shipped roadmap row, the CI marker, the `Merged:` marker at `closed_at`, the changelog PR link, and the P4 close.

## Waves

One wave.

## Target Architecture

### Components

- `ravintio-north-star`: two scripts, their tests, and north-star Step 5.

### Data Ownership

The scripts write the roadmap, the archived build log, and the changelog. The north-star skill owns all three.

### Integration Points

- The GitHub REST API through `gh api`.

## Stack

Node.js ES modules, `node:test`.

## Scope Boundaries

### In Scope

- Both scripts, with a test seam for `gh`.
- North-star Step 5 items 1, 6, and 8 call the scripts.

### Out of Scope

- The squash command itself. It stays a command on its own.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- 0 new suite failures against the baseline.
- Neither script writes a file before all its API reads succeed.

## Constraints and Assumptions

### Constraints

- No new dependencies.

### Assumptions

- `gh api` returns the PR `closed_at` and the run list for a head commit. If wrong, the script exits 2 and writes nothing.

## Scenario Paths

1. Happy path: after the squash, the agent runs the close wait, the reset, and the records script.
2. First-run path: a run with no CI run writes no CI marker.
3. Error path: the roadmap row is not `active`. The script exits 2 and writes nothing.
4. Cross-session continuity: the scripts live in the pack, so a new session runs them.

## Acceptance Criteria

- AC-1: `ci-wait.mjs checks` exits 0 when every check run passes, 1 when one fails, and 3 when none starts in time.
- AC-2: `ci-wait.mjs close` exits 0 once the close run on the head ends, and 3 on time-out.
- AC-3: `post-squash.mjs` writes the five records, with `Merged:` at `closed_at`.
- AC-4: `post-squash.mjs` exits 2 and writes nothing on a bad input, a row that is not `active`, or a failed API read.
- AC-5: North-star Step 5 calls both scripts.
