---
title: "Requirement: REQ-002 - Roadmap"
summary: "The roadmap file the agent writes and keeps current."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-002 - Roadmap

**Skill:** [plan](../../../ravintio-zero/skills/ravintio-plan/SKILL.md)
**Feature:** 0000001-ravintio-north-star
**Source:** US-002
**Priority:** must-have

## User Story

As the agent, I split the north star into features in `plan/roadmap.md`, so that the human can follow and redirect the work.

## Functional Requirements
- The pack ships `templates/roadmap.template.md` with a table of order, feature id, title, status, and PR.
- Status takes `planned`, `active`, `shipped`, or `dropped`.
- The agent writes the roadmap before the first P0 and commits it at once.
- The agent updates the status column at each feature start and merge.
- The agent may add, reorder, or drop planned features. Each change gets a line in the roadmap's change log.

## Acceptance Criteria
- [ ] AC-1: Template present
  - Given the pack folder
  - When a reader opens `templates/roadmap.template.md`
  - Then it holds the feature table and a change log section
- [ ] AC-2: Roadmap before P0
  - Given an active north star and no roadmap
  - When the north-star skill starts
  - Then its first step writes and commits `plan/roadmap.md`
- [ ] AC-3: Empty roadmap
  - Given a roadmap with no planned rows
  - When the north-star skill picks the next feature
  - Then it runs the loop-end step

## Dependencies
- REQ-001.
