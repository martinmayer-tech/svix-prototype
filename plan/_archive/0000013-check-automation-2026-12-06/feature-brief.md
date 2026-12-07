# Feature Brief - Check automation

## Business Goal

Two checks need a manual step today. The baseline recorder can't read the pack's own test output, and the docs ship check runs only at P4. Each run should record the baseline with the script, and P2 should find a stale living doc.

## Features

- F-001 (backlog 0000005): `baseline-failures.mjs` reads node:test TAP output for `record` and `check`. The `# tests` line marks a finished run. Each top-level `not ok` line names a failure.
- F-002 (backlog 0000007): `ravintio-implement` runs `docs-check.mjs ship --base origin/{base}` before the full suite at the P2 close.

## Waves

One wave.

## Target Architecture

### Components

- `ravintio-north-star`: `scripts/baseline-failures.mjs`, `ravintio-implement`, P0 start step 3, P3 rule `p3-baseline-check`.

### Data Ownership

No data changes.

### Integration Points

None.

## Stack

Node 22 scripts, Markdown skills, `node:test`.

## Scope Boundaries

### In Scope

- TAP parsing in `baseline-failures.mjs`, with tests.
- The P2 docs ship check in `ravintio-implement`.
- The text of P0 start step 3 and `p3-baseline-check`.

### Out of Scope

- Backlog 0000008, 0000009, and 0000010.
- Other test runners.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- 0 new suite failures against the baseline.
- `record` on a 93-test TAP output runs in under 1 second.

## Constraints and Assumptions

### Constraints

- None from the north star.

### Assumptions

- node:test prints top-level results with no indent and subtests with 4 spaces. If wrong, the parser counts a subtest as a failure.

## Scenario Paths

1. Happy path: P0 runs the suite, and `record` writes the baseline from the TAP output.
2. First-run path: a repo with no suite writes `None.` as before.
3. Error path: the TAP output has no `# tests` line. `record` exits 2 and writes no file.
4. Cross-session continuity: the baseline file is in git, so a resumed P3 runs `check` against it.

## Acceptance Criteria

- AC-1: `record` on TAP output writes the file with each failed top-level test, or `None.`.
- AC-2: `check` on TAP output prints `inherited:` or `new:` per failed test.
- AC-3: `ravintio-implement` runs `docs-check.mjs ship` before the P2 full suite.
