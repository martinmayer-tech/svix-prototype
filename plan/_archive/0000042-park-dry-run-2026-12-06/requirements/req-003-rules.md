---
title: "Requirement: REQ-003 - Park Command names the dry run"
summary: "The Park Command names --dry-run and runs it first."
status: "active"
version: "0.18.0"
---
# Requirement: REQ-003 - Park Command names the dry run

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000042-park-dry-run
**Source:** US-001 (backlog 0000039)
**Priority:** must-have

## User Story

As the agent, I find the dry run in the Park Command. I then run it before a live park.

## Functional Requirements
- The Park Command names `--dry-run` and tells the agent to run it first.

## Acceptance Criteria
- [ ] AC-3: Rule
  - Given the Park Command
  - When a test reads it
  - Then it names `--dry-run`

## Dependencies
- REQ-001 and REQ-002.
