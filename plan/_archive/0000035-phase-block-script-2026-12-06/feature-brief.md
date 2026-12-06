# Feature Brief - Phase block script

## Business Goal

The agent opens and closes each build-log phase block by hand or from a scratch helper that a new session loses. A pack script makes the block, its times, and the Summary the same in every run.

## Features

- F-001 (backlog 0000034): `scripts/build-log-phase.mjs` with `init`, `open`, `close`, `line`, and `summary`. It reads the clock and writes each time itself.
- F-002: the P0 start, phase invocation, and ship rules name the script.

## Waves

One wave.

## Target Architecture

### Components

- `ravintio-north-star`: one new script, its test, and four skill rules.

### Data Ownership

No data changes.

### Integration Points

None.

## Stack

Node.js ES modules, Markdown, `node:test`.

## Scope Boundaries

### In Scope

- The header, phase blocks, log lines, and the Summary.
- The rules that tell the agent to run the script.

### Out of Scope

- Unit markers, which `build-log-mark.mjs` writes.
- The post-squash P4 close, which `build-log-close.mjs` writes.

### Deferred

- None.

## Non-Functional Requirements

- 0 new suite failures against the baseline.
- Each log the script writes passes `build-log-check.mjs`.

## Constraints and Assumptions

### Constraints

- A refusal exits 2 and changes no file, as in `build-log-mark.mjs`.

### Assumptions

- The template's block shape stays stable. If wrong, the script's test fails on the template change.

## Scenario Paths

1. Happy path: `init`, then `open` and `close` for P0 to P4, then `summary`. The check passes.
2. First-run path: `init` refuses an existing log, so a resume appends with `open`.
3. Error path: `open` while a block is still open, or `close` on a closed block, exits 2.
4. Cross-session continuity: the script lives in the pack, so a new session has it.

## Acceptance Criteria

- AC-1: `init` writes the header, `open` writes a block from the template, and `close` fills `End`, `Wall clock`, and `Wall clock (s)` and adds `Complete: P<n>`.
- AC-2: `summary` fills the P4 times and the Summary from the log. A full log from the script passes `build-log-check.mjs`.
- AC-3: Each refusal exits 2 and changes no file.
- AC-4: The P0 start, phase invocation, and ship rules name the script.
