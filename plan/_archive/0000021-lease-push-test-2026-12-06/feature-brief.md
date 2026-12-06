# Feature Brief - Lease push test

## Business Goal

The branch reset after each squash has two paths, and only one ran live on this host. A script with a test should prove both paths before a host needs them.

## Features

- F-001 (backlog 0000017): a new `scripts/branch-reset.mjs` runs the reset. North-star Step 5 calls it. A test drives it against a local bare remote, with the branch present and with it deleted.

## Waves

One wave.

## Target Architecture

### Components

- `ravintio-north-star`: a new `scripts/branch-reset.mjs`, north-star Step 5 item 6, and a new test file.

### Data Ownership

No data changes.

### Integration Points

- Git only. The test uses a local bare repository, with no network.

## Stack

Node 22 scripts, Git, `node:test`.

## Scope Boundaries

### In Scope

- The reset script and its test.
- The Step 5 text that calls it.

### Out of Scope

- The wait for the close run. It needs the GitHub API.
- Backlog 0000018 and 0000019.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- 0 new suite failures against the baseline.
- The test runs in under 5 seconds with no network.

## Constraints and Assumptions

### Constraints

- None from the north star.

### Assumptions

- The test host has `git`. If wrong, the test fails at its first call.

## Scenario Paths

1. Happy path: the remote branch exists. The script resets to `origin/main` and pushes with the lease.
2. First-run path: CI deleted the branch. The script pushes with `-u` and no force.
3. Error path: the working tree holds changes. The script exits 2 and pushes nothing.
4. Cross-session continuity: the script reads only git state, so a resumed session runs it the same way.

## Acceptance Criteria

- AC-1: With the remote branch present, the script resets it to `origin/main` with the lease push.
- AC-2: With the remote branch deleted, the script pushes it with `-u` and no force.
- AC-3: A dirty working tree exits 2 and pushes nothing.
- AC-4: North-star Step 5 item 6 calls the script.
