---
title: "Requirement: REQ-001 - Phase block script"
summary: "A pack script writes the log header, each phase block, log lines, and the Summary with real clock reads."
status: "active"
version: "0.14.0"
---
# Requirement: REQ-001 - Phase block script

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000035-phase-block-script
**Source:** US-001 (backlog 0000034)
**Priority:** must-have

## User Story

As the agent, I open and close each phase block with one pack command. Every run then writes the same block with real times.

## Functional Requirements
- `build-log-phase.mjs init` writes the template header and the `## Phase Log` heading. It refuses an existing log.
- `open` writes a phase block from the template with `Start` from the clock. It refuses n outside 0 to 4, a second block for n, or another open block.
- `close` fills `End`, `Wall clock`, and `Wall clock (s)`, sets any counts given, and adds `Complete: P<n>`.
- `line` adds a timed line inside the newest block.
- `summary` closes P4 and appends the Summary, with totals worked out from the blocks.
- Each refusal exits 2 with one stderr line and changes no file.
- `RAVINTIO_MARK_CLOCK` sets the time for tests.

## Acceptance Criteria
- [ ] AC-1: Blocks
  - Given no build log
  - When the agent runs `init`, then `open` and `close` for a phase
  - Then the log holds the header and a block with exact times and a `Complete` line
- [ ] AC-2: Summary
  - Given a log with P0 to P3 closed and P4 open
  - When the agent runs `summary`
  - Then P4 closes, the Summary holds the totals, and `build-log-check.mjs` passes
- [ ] AC-3: Refusals
  - Given a bad call
  - When the script runs
  - Then it exits 2 and leaves the log as it was

## Dependencies
- None.
