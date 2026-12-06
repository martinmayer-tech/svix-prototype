# Feature Brief - Park REST API

## Business Goal

The park command fails on a host that refuses `gh pr` commands. No test covers the script, so a fix needs tests first. The phase block script also crashes at the start of a new run.

## Features

- F-001 (backlog 0000033): `park.mjs` lists and creates the chore PR with `gh api`. `park` and `finish-pr` take `--repo owner/repo`.
- F-002: rule `resume-park` and the Park Command name the REST form and `--repo`.
- F-003: `build-log-phase.mjs init` creates the log folder when it is missing.

## Waves

One wave.

## Target Architecture

### Components

- `ravintio-north-star`: the park script, two orchestrator references, the phase block script, the gh fake, and tests.

### Data Ownership

No data changes.

### Integration Points

- GitHub REST: `GET repos/{owner}/{repo}/pulls` with `head` and `state`, and `POST repos/{owner}/{repo}/pulls`.

## Stack

Node.js ES modules, Markdown, `node:test`.

## Scope Boundaries

### In Scope

- The two PR calls in `park.mjs`, their tests, and the rules that name them.
- The `init` folder fix and its test.

### Out of Scope

- The other park steps, which run git only.

### Deferred

- None.

## Non-Functional Requirements

- 0 new suite failures against the baseline.
- The park tests run against a local bare remote and the fake gh, with no network.

## Constraints and Assumptions

### Constraints

- The script keeps its existing branch, path, and symlink checks.

### Assumptions

- The REST `head` filter takes `owner:branch`. If wrong, the list finds no PR and park raises a second one. GitHub then refuses it, because a PR for that head exists.

## Scenario Paths

1. Happy path: `finish-pr` finds no PR, pushes the chore branch, and creates the PR through `gh api`.
2. First-run path: a PR already exists, so `finish-pr` skips the chore branch.
3. Error path: the create call fails, so the script exits 1 on the feature branch.
4. Cross-session continuity: `resume-park` lists the PR with the REST form.

## Acceptance Criteria

- AC-1: `finish-pr` lists with `gh api repos/{owner}/{repo}/pulls?head={owner}:chore/park-{id}&state=all` and creates with a POST to `repos/{owner}/{repo}/pulls`. No `gh pr` call remains.
- AC-2: A found PR skips the chore branch. A failed call exits 1 and returns to the feature branch. A missing `--repo` exits 1 before any git change.
- AC-3: Rule `resume-park` and the Park Command name the REST form and `--repo`.
- AC-4: `build-log-phase.mjs init` creates a missing log folder.
