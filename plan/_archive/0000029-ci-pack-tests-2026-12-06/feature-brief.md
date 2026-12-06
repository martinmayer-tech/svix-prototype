# Feature Brief - CI pack tests

## Business Goal

CI runs no tests. P3 reports the pack suite from a local clone only, so a PR can reach `main` with a failing test.

## Features

- F-001 (backlog 0000023): a new `pack-tests` job in the pack workflow and its repo copy. It runs the pack suite on every open or updated PR.

## Waves

One wave.

## Target Architecture

### Components

- `ravintio-north-star`: the workflow template, its repo copy, one test, and the docs that list the CI jobs.

### Data Ownership

No data changes.

### Integration Points

- GitHub Actions on `ubuntu-latest`.

## Stack

GitHub Actions YAML, `node:test`.

## Scope Boundaries

### In Scope

- The `pack-tests` job in both workflow files.
- A test that asserts the job, its trigger, its read-only scope, and its command.

### Out of Scope

- Running a consumer product's own `baselineCommand` in CI. Each product installs its own dependencies.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- 0 new suite failures against the baseline.
- The job reads the repo and nothing more.

## Constraints and Assumptions

### Constraints

- No new third-party action, so no new pin to review.

### Assumptions

- The runner's preinstalled Node runs `node --test` with a list of files. If wrong, the job fails on its first run and P3 sees it.

## Scenario Paths

1. Happy path: a PR opens. The job runs the suite and passes.
2. First-run path: a new repo gets the job from setup and runs the vendored pack suite.
3. Error path: a test fails. The job fails, and the merge waits.
4. Cross-session continuity: the job lives in git, so every later PR runs it.

## Acceptance Criteria

- AC-1: Both workflow files hold a `pack-tests` job that runs `node --test ravintio-north-star/tests/*.test.mjs`.
- AC-2: The job runs on an open or updated PR, skips the close event, and has read-only contents scope.
- AC-3: The two workflow files stay identical, and a test checks it.
- AC-4: The job runs and passes on this feature's PR.
