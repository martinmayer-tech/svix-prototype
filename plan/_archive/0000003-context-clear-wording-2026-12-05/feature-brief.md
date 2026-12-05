# Feature Brief - Context-clear wording

## Business Goal

The context hygiene rules tell the agent to issue `/clear`. Only the human can run `/clear`, and the north-star loop must never ask the human for anything but the north star. The rules must state what the agent does at each context bookend.

## Features

- F-001: The context hygiene rules describe actions the agent can take. They never ask the human to clear context.

## Waves

One wave.

## Target Architecture

### Components

- `ravintio-north-star`: the pipeline pack. Only orchestrator skill text changes.

### Data Ownership

No data changes.

### Integration Points

None.

## Stack

Markdown skill files. Tests with `node:test`.

## Scope Boundaries

### In Scope

- `orc-context-bookends` in `orchestrator-context-hygiene.md`.
- `phase-context-clear` in `orchestrator-phase-invocation.md`.
- Step 1 of `orchestrator-p0-start-actions.md` and the Pack Index row in the orchestrator `SKILL.md`.
- A pack test that checks the new wording.

### Out of Scope

- Backlog 0000002 and any other pipeline behaviour.
- Hooks.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- The pack suite passes: 0 new failures against the baseline.
- Changed prose passes `prose-check.mjs`.

## Constraints and Assumptions

### Constraints

- North-star limit: change only the context-clear wording and its records.

### Assumptions

- The host compacts context on its own. If wrong, a long run grows its context, and the human can still clear it between features.

## Scenario Paths

1. Happy path: at each bookend the agent commits its artifacts and continues with no question.
2. First-run path: a fresh P0 needs no clear. The agent continues from files.
3. Error path: context grows large mid-run. The agent commits every artifact at the phase end, so a host compaction loses no state.
4. Cross-session continuity: if the human clears context, resume detection restarts from the build log.

## Acceptance Criteria

- AC-1: No rule in the orchestrator skill tells the agent to issue `/clear` or to compact.
- AC-2: `orc-context-bookends` states that the agent never asks the human to clear context.
- AC-3: A pack test fails on the old wording and passes on the new wording.
