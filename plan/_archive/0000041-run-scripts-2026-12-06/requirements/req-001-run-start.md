---
title: "Requirement: REQ-001 - Run start script"
summary: "run-start.mjs sets the roadmap row, writes the sentinels, and opens the P0 block before the baseline."
status: "active"
version: "0.17.0"
---
# Requirement: REQ-001 - Run start script

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000041-run-scripts
**Source:** US-001 (backlog 0000038)
**Priority:** must-have

## User Story

As the agent, I start a run with one command. The P0 block then opens before the baseline runs.

## Functional Requirements
- Refuse an existing `plan/current/`, a missing row, a row that is not `planned`, or another `active` row.
- Delete a stale `plan/.run-speed` and any `plan/.run-mode`.
- Set the row to `active` and append the change-log line.
- Write the three sentinels, with the speed from the north star.
- Run `build-log-phase.mjs init` and `open 0`, then print the baseline command.
- A refusal exits 2 and changes no file.

## Acceptance Criteria
- [ ] AC-1: Start
  - Given a roadmap with a `planned` row and no `plan/current/`
  - When the agent runs `run-start.mjs` for it
  - Then the row is `active`, the sentinels exist, and the log holds an open P0 block
  - And each refusal case exits 2 and leaves the files as they were

## Dependencies
- None.
