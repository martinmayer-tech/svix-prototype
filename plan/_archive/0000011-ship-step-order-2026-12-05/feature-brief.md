# Feature Brief - Ship step order

## Business Goal

Ship must run end to end with no workaround. The version bump must run while the confirmed design still exists. Records that need the PR or its CI run must land after the merge, so they don't start CI again.

## Features

- F-001 (backlog 0000004): ship sets the version before it archives `plan/current/`.
- F-002 (backlog 0000006): the CI duration marker and the changelog PR link land in the post-merge commit. The CI marker uses the REST runs call. The governance report says `not measured` when no CI marker exists.

## Waves

One wave.

## Target Architecture

### Components

- `ravintio-north-star`: `ravintio-ship` skill, `ravintio-north-star` skill, `workflow-metrics.mjs`, `pipeline-reference.md`.

### Data Ownership

No data changes.

### Integration Points

GitHub REST API: `repos/{owner}/{repo}/actions/runs?head_sha={sha}`.

## Stack

Markdown skills, Node 22 scripts, `node:test`.

## Scope Boundaries

### In Scope

- Ship steps 4 to 6 in the new order, with the fast batch and step references updated.
- Rules `shp-ci-duration-marker` and `rm-ship-option1-capture`.
- North-star skill Step 5 item 8.
- The CI row in `workflow-metrics.mjs`.
- Pack tests for the step order, the CI rule, and the metrics row.

### Out of Scope

- Branch reset after a deleted branch (backlog 0000002, roadmap row 3).

### Deferred

Nothing deferred.

## Non-Functional Requirements

- 0 new suite failures against the baseline.
- 0 prose breaches above the baseline.

## Constraints and Assumptions

### Constraints

- None from the north star.

### Assumptions

- The REST runs call returns `run_started_at` and `updated_at` for a run. If wrong, the agent writes no marker.

## Scenario Paths

1. Happy path: ship sets the version, archives, assesses, raises the PR, and merges. The post-merge commit adds the CI marker and the PR link.
2. First-run path: a repo with no `docs/about.md` sets the version in `product.yml` only.
3. Error path: the runs call returns nothing. The agent writes no marker, and the report reads `not measured`.
4. Cross-session continuity: if a session stops after the merge, resume detection finds the shipped PR, and the north-star skill writes the post-merge commit.

## Acceptance Criteria

- AC-1: In `ravintio-ship`, the version step comes before the archive step.
- AC-2: No ship rule names `gh run view` or updates the changelog before the merge. The north-star skill's post-merge commit adds the CI marker and the PR link.
- AC-3: `workflow-metrics.mjs` prints `not measured` for the CI row when no marker exists.
