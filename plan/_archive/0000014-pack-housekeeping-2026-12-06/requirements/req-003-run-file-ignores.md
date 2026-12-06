---
title: "Requirement: REQ-003 - Run file ignore rules"
summary: "Setup and the pack .gitignore ignore plan/.run-speed and plan/.orchestrator-loaded."
status: "active"
version: "0.6.0"
---
# Requirement: REQ-003 - Run file ignore rules

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000014-pack-housekeeping
**Source:** US-003 (backlog 0000010)
**Priority:** must-have

## User Story

As the agent, I see no run file as untracked, so that a broad `git add` stays safe.

## Functional Requirements
- The pack `.gitignore` holds `plan/.run-speed` and `plan/.orchestrator-loaded`.
- The required ignore list in `setup.sh` and `setup.ps1` holds both lines.
- The repo `.gitignore` holds both lines.
- Ship Step 8 still deletes `plan/.run-speed`.

## Acceptance Criteria
- [ ] AC-5: Ignore lines
  - Given the pack `.gitignore` and both setup scripts
  - When setup writes or extends a consumer `.gitignore`
  - Then the file holds `plan/.run-speed` and `plan/.orchestrator-loaded`

## Dependencies
- None.
