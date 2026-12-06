---
title: "Requirement: REQ-003 - Step 5 calls the scripts"
summary: "North-star Step 5 runs the CI wait and the records from the pack scripts."
status: "active"
version: "0.11.0"
---
# Requirement: REQ-003 - Step 5 calls the scripts

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000030-post-squash-script
**Source:** US-001 (backlog 0000024)
**Priority:** must-have

## User Story

As the human, I see each run wait for CI the same way, so that no squash goes ahead early.

## Functional Requirements
- Step 5 item 1 runs `ci-wait.mjs checks`.
- Step 5 item 6 runs `ci-wait.mjs close` before `branch-reset.mjs`.
- Step 5 item 8 runs `post-squash.mjs`, which takes `Merged:` from `closed_at`.

## Acceptance Criteria
- [ ] AC-5: Step 5
  - Given the north-star skill
  - When a reader opens Step 5
  - Then items 1, 6, and 8 name `ci-wait.mjs` and `post-squash.mjs`

## Dependencies
- REQ-001 and REQ-002.
