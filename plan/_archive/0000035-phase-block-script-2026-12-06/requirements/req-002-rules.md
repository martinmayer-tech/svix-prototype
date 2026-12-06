---
title: "Requirement: REQ-002 - Rules name the script"
summary: "The P0 start, phase invocation, and ship rules tell the agent to run the phase block script."
status: "active"
version: "0.14.0"
---
# Requirement: REQ-002 - Rules name the script

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000035-phase-block-script
**Source:** US-001 (backlog 0000034)
**Priority:** must-have

## User Story

As the agent, I find the script in the rule I read at each phase boundary. I then never write a block by hand.

## Functional Requirements
- Rule `p0-start-build-log` names `build-log-phase.mjs init` and `open 0`.
- Rules `phase-build-log-first` and `phase-close-block` name `open` and `close`.
- Ship Step 3 names `summary`.

## Acceptance Criteria
- [ ] AC-4: Rules
  - Given the pack skills
  - When a test reads the four rules
  - Then each names its script command

## Dependencies
- REQ-001.
