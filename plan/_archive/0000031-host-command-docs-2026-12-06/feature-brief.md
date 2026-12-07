# Feature Brief - Host command docs

## Business Goal

Ship tells the agent to run `gh pr create`, which the host refuses. The `merge-guard` message tells the agent how to write files and raise a PR, but not how to search or read without a block.

## Features

- F-001 (backlog 0000025): ship leads with the REST create form, `gh api repos/{owner}/{repo}/pulls --input {file}`. `gh pr create` stays as the form for hosts that allow it.
- F-002 (backlog 0000026): the `merge-guard` message and the hook standard name the Grep tool for searches. They also say to run each read apart from any log write.

## Waves

One wave.

## Target Architecture

### Components

- `ravintio-north-star`: the ship skill, the `merge-guard` hook message, and `hook-enforcement.md`.

### Data Ownership

No data changes.

### Integration Points

None.

## Stack

Markdown skills, a Node.js hook, `node:test`.

## Scope Boundaries

### In Scope

- Ship rules `rm-ship-option1-commands` and `shp-pr-attribution-check`.
- The `merge-guard` block message and the `ob-hook-merge-guard` rule.

### Out of Scope

- The `merge-guard` tripwire itself. It stays fail-closed (ADR-0007).
- The `park.mjs` code. Backlog 0000033 covers it.

### Deferred

- 0000033: `park.mjs` calls `gh pr`, which the host refuses.

## Non-Functional Requirements

- 0 new suite failures against the baseline.
- `merge-guard` allows and blocks the same commands as before.

## Constraints and Assumptions

### Constraints

- None from the north star.

### Assumptions

- The agent reads the block message when a hook blocks a call. If wrong, the agent repeats a blocked shape.

## Scenario Paths

1. Happy path: ship raises the PR with the REST form at the first try.
2. First-run path: a host that allows `gh pr` still finds that form in ship.
3. Error path: a search names a guarded word. The block message points to the Grep tool.
4. Cross-session continuity: the text lives in the pack, so a new session reads it.

## Acceptance Criteria

- AC-1: Ship rule `rm-ship-option1-commands` shows the REST create form before `gh pr create`.
- AC-2: Ship rule `shp-pr-attribution-check` names the create call without naming `gh pr create`.
- AC-3: The `merge-guard` block message names the Grep tool and a read on its own.
- AC-4: The `ob-hook-merge-guard` rule says the same, and the hook's allow and block lists pass unchanged.
