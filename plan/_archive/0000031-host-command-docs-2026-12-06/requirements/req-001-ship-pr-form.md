---
title: "Requirement: REQ-001 - Ship leads with the REST create form"
summary: "Ship shows the REST create form first and keeps gh pr create for hosts that allow it."
status: "active"
version: "0.12.0"
---
# Requirement: REQ-001 - Ship leads with the REST create form

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000031-host-command-docs
**Source:** US-001 (backlog 0000025)
**Priority:** must-have

## User Story

As the human, I see ship raise the PR at the first try, so that no run stalls on a refused command.

## Functional Requirements
- Rule `rm-ship-option1-commands` shows `gh api repos/{owner}/{repo}/pulls --input {file}` before `gh pr create`.
- Rule `shp-pr-attribution-check` names the PR create call, not `gh pr create`.

## Acceptance Criteria
- [ ] AC-1: Create form
  - Given the ship skill
  - When a reader opens rule `rm-ship-option1-commands`
  - Then the REST create form comes before `gh pr create`
- [ ] AC-2: Attribution check
  - Given the ship skill
  - When a reader opens rule `shp-pr-attribution-check`
  - Then it names the PR create call and not `gh pr create`

## Dependencies
- None.
