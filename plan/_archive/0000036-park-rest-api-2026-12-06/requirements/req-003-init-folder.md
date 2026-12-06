---
title: "Requirement: REQ-003 - Init makes the log folder"
summary: "build-log-phase.mjs init creates the log folder when it is missing."
status: "active"
version: "0.15.0"
---
# Requirement: REQ-003 - Init makes the log folder

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000036-park-rest-api
**Source:** US-002 (found at this run's P0)
**Priority:** must-have

## User Story

As the agent, I start a run's log with one command. It works when `plan/current/` is missing.

## Functional Requirements
- `init` creates the log's folder, with any missing parents, before it writes.

## Acceptance Criteria
- [ ] AC-4: Folder
  - Given no log folder
  - When the agent runs `init`
  - Then the folder and the log exist, and the exit code is 0

## Dependencies
- None.
