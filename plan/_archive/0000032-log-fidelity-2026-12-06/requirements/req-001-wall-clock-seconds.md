---
title: "Requirement: REQ-001 - Wall clock in seconds"
summary: "Each phase block records its wall clock in seconds, and the check and close scripts handle the row."
status: "active"
version: "0.13.0"
---
# Requirement: REQ-001 - Wall clock in seconds

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000032-log-fidelity
**Source:** US-001 (backlog 0000027)
**Priority:** must-have

## User Story

As the human, I see each phase time in seconds, so that a short phase still shows its cost.

## Functional Requirements
- The build-log template has a `Wall clock (s)` row after each `Wall clock` row, and a `Total wall clock (s)` Summary row.
- `build-log-check.mjs` fails a `Wall clock (s)` value that is not a whole number equal to End minus Start in seconds.
- A log with no seconds row still passes.
- `build-log-close.mjs` sets the P4 `Wall clock (s)` and the `Total wall clock (s)` rows where they exist.

## Acceptance Criteria
- [ ] AC-1: Check
  - Given a build log with a `Wall clock (s)` row
  - When `build-log-check.mjs` runs
  - Then it passes an exact value, fails any other, and passes a log with no such row
- [ ] AC-2: Close
  - Given a build log with both seconds rows
  - When `build-log-close.mjs` runs
  - Then it sets the P4 seconds and the total seconds from the given end

## Dependencies
- None.
