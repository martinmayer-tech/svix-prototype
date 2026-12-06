# Feature Brief - Log fidelity

## Business Goal

Whole-minute wall clocks read 0 for most short phases, so the record hides how long they took. A docs unit can log RED, GREEN, and Done in one second, so its RED marks nothing.

## Features

- F-001 (backlog 0000027): each phase block gets a `Wall clock (s)` row. `build-log-check.mjs` checks it exactly, and `build-log-close.mjs` sets it for P4 and the total.
- F-002 (backlog 0000028): `build-log-mark.mjs` refuses a GREEN in the same second as the unit's RED. The implement skill states the rule.

## Waves

One wave.

## Target Architecture

### Components

- `ravintio-north-star`: the build-log template, three scripts, the implement skill, and the phase rules.

### Data Ownership

No data changes.

### Integration Points

None.

## Stack

Node.js ES modules, Markdown, `node:test`.

## Scope Boundaries

### In Scope

- The `Wall clock (s)` and `Total wall clock (s)` rows, their check, and their close.
- The GREEN timing check in `build-log-mark.mjs`, with a test clock.
- The implement skill, the phase-close rule, ship Step 3, and the workflow review check 3.

### Out of Scope

- A script that opens and closes phase blocks. Backlog 0000034 covers it.

### Deferred

- 0000034: no pack script opens or closes a phase block.

## Non-Functional Requirements

- 0 new suite failures against the baseline.
- A log with no seconds row still passes the check.

## Constraints and Assumptions

### Constraints

- Old archived logs stay valid.

### Assumptions

- A real check between RED and GREEN takes at least one second. If wrong, a fast unit sees a refusal and runs the mark again.

## Scenario Paths

1. Happy path: a phase block records `Wall clock (s)`, and the check passes.
2. First-run path: an old log with no seconds row passes.
3. Error path: a seconds row that differs from End minus Start fails the check.
4. Cross-session continuity: the rules live in the pack, so each new run follows them.

## Acceptance Criteria

- AC-1: The template has a `Wall clock (s)` row, and `build-log-check.mjs` fails a seconds row that differs from End minus Start.
- AC-2: `build-log-close.mjs` sets the P4 `Wall clock (s)` and the Summary `Total wall clock (s)` rows when they exist.
- AC-3: `build-log-mark.mjs` exits 2 on a GREEN in the same second as the unit's RED.
- AC-4: The implement skill states the marker timing rule and names the docs unit check.
