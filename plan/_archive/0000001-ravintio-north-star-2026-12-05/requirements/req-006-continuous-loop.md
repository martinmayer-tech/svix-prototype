---
title: "Requirement: REQ-006 - Continuous loop"
summary: "The outer loop that picks features, resumes after a reset, and ends with a report."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-006 - Continuous loop

**Skill:** [plan](../../../ravintio-zero/skills/ravintio-plan/SKILL.md)
**Feature:** 0000001-ravintio-north-star
**Source:** US-006
**Priority:** must-have

## User Story

As the agent, I start the next feature after each merge, so that the build continues until the roadmap ends.

## Functional Requirements
- The pack ships a `ravintio-north-star` skill that owns the outer loop.
- After each merge, the skill marks the row `shipped` and starts P0 for the next `planned` row.
- When no `planned` row remains, the skill sets the north star to `status: achieved`.
- It then writes `plan/north-star-report.md` from a template and stops.
- Resume detection reports an active north star and the next roadmap row.

## Acceptance Criteria
- [ ] AC-1: Skill present
  - Given the pack folder
  - When setup copies skills
  - Then `.claude/skills/ravintio-north-star/SKILL.md` exists
- [ ] AC-2: Resume finding
  - Given an active north star and a roadmap with a planned row
  - When resume detection runs
  - Then it reports the next feature
- [ ] AC-3: Achieved north star
  - Given a north star with `status: achieved`
  - When resume detection runs
  - Then it reports no next feature

## Dependencies
- REQ-001, REQ-002, REQ-005.
