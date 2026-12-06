# Feature Brief - Pack housekeeping

## Business Goal

Three small pack defects cost each run a manual step or a blocked command. The P0 gate names a folder that doesn't exist. The PR guard blocks a create call with no hint of the safe form. Two run files show as untracked in a fresh clone.

## Features

- F-001 (backlog 0000008): rule `p0-gate-pack-paths` names `ravintio-north-star/` and `.claude/`. `ravintio-implement` copies each changed pack skill or hook to `.claude/`. P3 diffs the two trees.
- F-002 (backlog 0000009): ship Step 9 writes the PR body with the Write tool and runs the create call on its own. The `merge-guard` block message names the create form.
- F-003 (backlog 0000010): the pack `.gitignore` and both setup scripts add `plan/.run-speed` and `plan/.orchestrator-loaded`.

## Waves

One wave.

## Target Architecture

### Components

- `ravintio-north-star`: P0 gate reference, `ravintio-implement`, `ravintio-validate-and-accept`, `ravintio-ship`, `merge-guard.mjs`, `.gitignore`, `setup.sh`, `setup.ps1`.

### Data Ownership

No data changes.

### Integration Points

None.

## Stack

Node 22 hooks, Bash and PowerShell setup, Markdown skills, `node:test`.

## Scope Boundaries

### In Scope

- The three backlog entries.
- The repo `.gitignore`, so this repo matches what setup writes.

### Out of Scope

- The upstream `src/ravintio-north-star/` support in scripts. It still serves the upstream layout.
- A wider guard rule. The guard keeps its match.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- 0 new suite failures against the baseline.

## Constraints and Assumptions

### Constraints

- None from the north star.

### Assumptions

- `.claude/` stays gitignored. If wrong, the copy step would also stage the files.

## Scenario Paths

1. Happy path: a run edits a pack skill, copies it to `.claude/`, and P3 finds no drift.
2. First-run path: setup on a fresh repo writes all four plan ignore lines.
3. Error path: the guard blocks a command. Its message names the Write tool and the `--input` create form.
4. Cross-session continuity: a fresh clone ignores `plan/.orchestrator-loaded` before any hook runs.

## Acceptance Criteria

- AC-1: The P0 gate rule names `.claude/` and no longer names `src/ravintio-north-star/` as a tree of this repo.
- AC-2: `ravintio-implement` copies changed pack skills and hooks to `.claude/`, and P3 diffs the trees.
- AC-3: Ship Step 9 says to write the PR body with the Write tool and keep the create call on its own.
- AC-4: The guard block message names the create form with `--input`.
- AC-5: The pack `.gitignore` and both setup lists hold `plan/.run-speed` and `plan/.orchestrator-loaded`.
