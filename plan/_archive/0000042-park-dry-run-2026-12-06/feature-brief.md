# Feature Brief - Park dry run

## Business Goal

The 0000036 run checked the park create call against a fake gh only. A live park raises a real chore PR, so no run has checked the full call order against GitHub.

## Features

- F-001 (backlog 0000039): `park.mjs park` and `finish-pr` take `--dry-run`. The flag runs every check and the live list call. It then prints each push and create call it would make, and changes nothing.
- F-002: the Park Command names the flag and tells the agent to run it first.

## Waves

One wave.

## Target Architecture

### Components

- `ravintio-north-star`: `park.mjs`, its test, and the Park Command reference.

### Data Ownership

No data changes.

### Integration Points

- The GitHub REST API list call, read only.

## Stack

Node.js ES modules, Markdown, `node:test`.

## Scope Boundaries

### In Scope

- The flag on `park` and `finish-pr`, its test, and the rule.

### Out of Scope

- A dry run for `resume` and `discard`.

### Deferred

- None.

## Non-Functional Requirements

- 0 new suite failures against the baseline.
- A dry run changes no branch, ref, file, or remote.

## Constraints and Assumptions

### Constraints

- The dry run makes the list call only. It never runs a git write or a POST.

### Assumptions

- `git ls-remote` reads the remote chore branch without a fetch. If wrong, the dry run reports the base as unknown.

## Scenario Paths

1. Happy path: no PR exists, so the dry run prints the cut, commit, push, and create steps.
2. First-run path: no chore branch exists, so the base reads `origin/main`.
3. Error path: a malformed `--repo` or a failed list call exits 1 with no change.
4. Cross-session continuity: the flag lives in the pack script.

## Acceptance Criteria

- AC-1: `finish-pr --dry-run` makes the list call, prints the planned steps, and leaves the branch, refs, tree, and remote unchanged.
- AC-2: `park --dry-run` runs the park checks and prints the feature-branch push before the finish-pr steps. It changes nothing.
- AC-3: The Park Command names `--dry-run`.
