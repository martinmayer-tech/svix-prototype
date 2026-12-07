---
title: "Requirement: REQ-002 - P2 docs ship check"
summary: "ravintio-implement runs docs-check.mjs ship before the P2 full suite."
status: "active"
version: "0.5.0"
---
# Requirement: REQ-002 - P2 docs ship check

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000013-check-automation
**Source:** US-002 (backlog 0000007)
**Priority:** must-have

## User Story

As the agent, I run the docs ship check at the P2 close, so that a stale living doc shows before ship.

## Functional Requirements
- After the docs of the last requirement land, P2 runs `node ravintio-north-star/scripts/docs-check.mjs ship --base origin/{base}`.
- P2 fixes each finding before the full suite starts.
- P4 Step 3 keeps its own run as the final check.

## Acceptance Criteria
- [ ] AC-3: Check before the suite
  - Given `skills/ravintio-implement/SKILL.md`
  - When a reader opens the P2 close rules
  - Then the docs ship check runs before the one full suite run

## Dependencies
- None.
