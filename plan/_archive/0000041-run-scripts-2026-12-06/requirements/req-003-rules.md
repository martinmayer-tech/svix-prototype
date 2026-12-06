---
title: "Requirement: REQ-003 - Rules name the scripts"
summary: "The P0 start rules, ship Steps 5, 6, and 8, and the build-log template name the scripts."
status: "active"
version: "0.17.0"
---
# Requirement: REQ-003 - Rules name the scripts

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000041-run-scripts
**Source:** US-001 (backlog 0000038)
**Priority:** must-have

## User Story

As the agent, I find each script in the rule I read at its step. I then skip no step.

## Functional Requirements
- Rules `p0-start-baseline`, `p0-start-sentinel`, and `p0-start-build-log` name `run-start.mjs`.
- Ship Steps 5, 6, and 8 name `run-archive.mjs`.
- The template comment names `build-log-phase.mjs`.

## Acceptance Criteria
- [ ] AC-3: Rules
  - Given the pack skills and the template
  - When a test reads them
  - Then each names its script

## Dependencies
- REQ-001 and REQ-002.
