---
title: "Requirement: REQ-002 - Park dry run"
summary: "park --dry-run runs the park checks and prints the push before the finish-pr steps."
status: "active"
version: "0.18.0"
---
# Requirement: REQ-002 - Park dry run

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000042-park-dry-run
**Source:** US-001 (backlog 0000039)
**Priority:** must-have

## User Story

As the agent, I check a full park before it pushes. I then raise no PR by mistake.

## Functional Requirements
- Run every park check.
- Print the feature-branch push, then run the finish-pr dry run.

## Acceptance Criteria
- [ ] AC-2: Park
  - Given a committed `plan/current/park.md`
  - When the agent runs `park --dry-run`
  - Then the push line prints before the create line
  - And nothing changes

## Dependencies
- REQ-001.
