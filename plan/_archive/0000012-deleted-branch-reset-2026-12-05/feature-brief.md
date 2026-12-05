# Feature Brief - Deleted branch reset

## Business Goal

The loop must cut the next feature branch with no stop when CI has already deleted the session branch. The reset must never race the cleanup job.

## Features

- F-001 (backlog 0000002): north-star skill Step 5 waits for the PR's close run to end. It then resets the local branch to `origin/main`. A remote branch that still exists gets the lease push. A deleted remote branch gets a plain push with `-u` and no force.

## Waves

One wave.

## Target Architecture

### Components

- `ravintio-north-star`: north-star skill Step 5, ADR-0008 revision.

### Data Ownership

No data changes.

### Integration Points

GitHub REST API: the runs list for the PR head, read-only.

## Stack

Markdown skills, `node:test`.

## Scope Boundaries

### In Scope

- Step 5 item 6 of the north-star skill.
- A revision section in ADR-0008.
- A pack test for the new step text.

### Out of Scope

- A change to the `cleanup-branch` CI job.
- Backlog 0000005, 0000007, 0000008, 0000009, and 0000010.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- 0 new suite failures against the baseline.
- 0 prose breaches above the baseline.

## Constraints and Assumptions

### Constraints

- None from the north star.

### Assumptions

- The close run appears in the runs list for the PR head within a minute of the squash. If wrong, the agent waits up to 5 minutes, then goes on.

## Scenario Paths

1. Happy path: CI deletes the branch. The agent waits for the close run, resets, and pushes with `-u`.
2. First-run path: the branch never existed on the remote. The plain push creates it.
3. Error path: the close run never ends within 5 minutes. The agent fetches, checks the remote, and pushes by the rule that fits.
4. Cross-session continuity: if a session stops after the squash, the next session finds the remote state with `git ls-remote` and applies the same rule.

## Acceptance Criteria

- AC-1: Step 5 waits for the close run before any push.
- AC-2: Step 5 pushes with `-u` and no force when the remote branch is gone, and keeps the lease push when it exists.
- AC-3: ADR-0008 holds a revision that names the deleted-branch case.
