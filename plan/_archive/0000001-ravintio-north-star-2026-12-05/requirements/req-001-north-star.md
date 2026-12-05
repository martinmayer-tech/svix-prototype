---
title: "Requirement: REQ-001 - North star"
summary: "The north star file and the one question the agent asks when it is missing."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-001 - North star

**Skill:** [plan](../../../ravintio-zero/skills/ravintio-plan/SKILL.md)
**Feature:** 0000001-ravintio-north-star
**Source:** US-001
**Priority:** must-have

## User Story

As the human, I write a few loose lines in `plan/north-star.md`, so that the agents know the goal and its limits.

## Functional Requirements
- The pack ships `templates/north-star.template.md` with sections for the goal, limits, quality bar, and status.
- The status field takes `active` or `achieved`. A missing field reads as `active`.
- The north star may set `speed: fast`. The default speed is `standard`.
- If `plan/north-star.md` is missing or empty, the orchestrator asks one question: the north star text.
- The orchestrator asks no other question in any phase.

## Acceptance Criteria
- [ ] AC-1: Template present
  - Given the pack folder
  - When a reader opens `templates/north-star.template.md`
  - Then it holds the sections Goal, Limits, Quality bar, and Status
- [ ] AC-2: Missing north star
  - Given a repo with no `plan/north-star.md`
  - When resume detection runs
  - Then it reports a finding that asks the human for the north star
- [ ] AC-3: Only question
  - Given the orchestrator and phase skills
  - When a reader searches them for human gates
  - Then the north-star question is the only human question left

## Dependencies
- REQ-008 for the final paths.
