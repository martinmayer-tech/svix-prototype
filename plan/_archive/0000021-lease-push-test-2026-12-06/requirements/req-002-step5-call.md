---
title: "Requirement: REQ-002 - Step 5 calls the script"
summary: "North-star Step 5 item 6 runs branch-reset.mjs after the close-run wait."
status: "active"
version: "0.8.0"
---
# Requirement: REQ-002 - Step 5 calls the script

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000021-lease-push-test
**Source:** US-001 (backlog 0000017)
**Priority:** must-have

## User Story

As the agent, I reset the session branch with one tested script, so that both push paths work on any host.

## Functional Requirements
- North-star Step 5 item 6 keeps the close-run wait.
- It then runs `node ravintio-north-star/scripts/branch-reset.mjs {branch}` where the host allows one push branch only.

## Acceptance Criteria
- [ ] AC-4: Step 5 calls it
  - Given north-star Step 5 item 6
  - When a reader opens it
  - Then it runs `branch-reset.mjs` after the close-run wait

## Dependencies
- REQ-001.
