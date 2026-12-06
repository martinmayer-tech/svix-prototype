---
title: "Requirement: REQ-001 - P4 close"
summary: "A script closes the P4 block at the merge time, and Step 5 runs it."
status: "active"
version: "0.7.0"
---
# Requirement: REQ-001 - P4 close

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000020-run-metrics
**Source:** US-001 (backlog 0000015)
**Priority:** must-have

## User Story

As the human, I read a P4 time that covers all of ship, so that the report shows true times.

## Functional Requirements
- `build-log-close.mjs <log> --end <iso>` sets the P4 `End` and `Wall clock` rows and the `Total wall clock` row.
- It appends `P4 closed: {iso}` above the Summary divider.
- It exits 2 and changes nothing when the log lacks a P4 block or a Summary, or when the end is before the P4 start.
- North-star Step 5 item 8 runs it with the merge time. Ship Step 3 names its times as provisional.

## Acceptance Criteria
- [ ] AC-1: Close the block
  - Given an archived build log and an end time
  - When the script runs
  - Then P4 `End`, P4 `Wall clock`, and `Total wall clock` match the end time
  - And `build-log-check.mjs` still passes
  - But an end before the P4 start exits 2 and changes nothing
- [ ] AC-2: Step 5 runs it
  - Given north-star Step 5 item 8
  - When a reader opens it
  - Then it runs `build-log-close.mjs` with the merge time

## Dependencies
- None.
