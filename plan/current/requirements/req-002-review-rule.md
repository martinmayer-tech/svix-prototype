---
title: "Requirement: REQ-002 - The review runs the log check"
summary: "Workflow review check 3 runs build-log-check.mjs on each archived log."
status: "active"
version: "0.16.0"
---
# Requirement: REQ-002 - The review runs the log check

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000040-archive-log-check
**Source:** US-001 (backlog 0000037)
**Priority:** must-have

## User Story

As the agent, I review a run's times with the pack check. I then read no times by eye.

## Functional Requirements
- Workflow review check 3 runs `build-log-check.mjs` on each archived log and counts each finding.

## Acceptance Criteria
- [ ] AC-4: Rule
  - Given the workflow review skill
  - When a test reads check 3
  - Then it names `build-log-check.mjs`

## Dependencies
- REQ-001.
