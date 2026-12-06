# Feature Brief - Archive log check

## Business Goal

The workflow review cannot run the log check on archived logs, because every one fails on `main`. A merged log needs the checks that do not read branch history.

## Features

- F-001 (backlog 0000037): `build-log-check.mjs` skips checks 10 and 13 for a log that holds a `Merged:` line, and says so in its output.
- F-002: a test runs the check on every archived log.
- F-003: the workflow review's times check runs the log check on each archived log.

## Waves

One wave.

## Target Architecture

### Components

- `ravintio-north-star`: the log check, a test, and the workflow review skill.

### Data Ownership

No data changes.

### Integration Points

None.

## Stack

Node.js ES modules, Markdown, `node:test`.

## Scope Boundaries

### In Scope

- The skip of checks 10 and 13 on a merged log, and the note in the output.
- The archived-log test and the review rule.

### Out of Scope

- The other checks, which pass on every archive.

### Deferred

- None.

## Non-Functional Requirements

- 0 new suite failures against the baseline.
- A log with no `Merged:` line keeps every check.

## Constraints and Assumptions

### Constraints

- The archived logs stay as they are.

### Assumptions

- Each feature writes `Merged:` only after its squash. If wrong, checks 10 and 13 skip too early on that log.

## Scenario Paths

1. Happy path: an archived log with `Merged:` passes and the output names the skip.
2. First-run path: a log with no `Merged:` line runs checks 10 and 13 as before.
3. Error path: a merged log with a wrong seconds row still fails.
4. Cross-session continuity: the test runs on every archive on each PR.

## Acceptance Criteria

- AC-1: A log with a `Merged:` line skips checks 10 and 13, and the output names the skip.
- AC-2: A log with no `Merged:` line still fails an early `Complete` line.
- AC-3: Every archived log passes the check.
- AC-4: The workflow review times check runs the log check on each archived log.
