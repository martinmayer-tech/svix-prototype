---
title: "Requirement: REQ-002 - Run archive script"
summary: "run-archive.mjs writes the phase table from the log, archives the run, and removes the sentinels."
status: "active"
version: "0.17.0"
---
# Requirement: REQ-002 - Run archive script

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000041-run-scripts
**Source:** US-001 (backlog 0000038)
**Priority:** must-have

## User Story

As the agent, I archive a run with one command. The build report table then matches the log.

## Functional Requirements
- Refuse a missing `plan/current/build-report.md`, or a log that fails `build-log-check.mjs`.
- Pick the archive path, with a `-2` suffix and onwards when it exists.
- Write the title, run speed, `## Phases` table, the agent's sections, and the metrics.
- Copy, compare the file lists, then remove `plan/current/` and the sentinels.
- Print the literal paths to commit.

## Acceptance Criteria
- [ ] AC-2: Archive
  - Given a finished run with the agent's report sections
  - When the agent runs `run-archive.mjs`
  - Then the archive holds the run and a report whose table matches the log, and `plan/current/` and the sentinels are gone
  - And a log that fails the check exits 2 with no change

## Dependencies
- REQ-001.
