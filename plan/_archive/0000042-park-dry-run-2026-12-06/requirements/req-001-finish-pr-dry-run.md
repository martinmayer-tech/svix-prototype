---
title: "Requirement: REQ-001 - Finish-pr dry run"
summary: "finish-pr --dry-run makes the live list call, prints each planned step, and changes nothing."
status: "active"
version: "0.18.0"
---
# Requirement: REQ-001 - Finish-pr dry run

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000042-park-dry-run
**Source:** US-001 (backlog 0000039)
**Priority:** must-have

## User Story

As the agent, I see each call that finish-pr would make. I then park with no surprise.

## Functional Requirements
- Read `--dry-run` as a flag with no value.
- Make the live list call.
- If a PR exists, print the skip.
- Otherwise read the remote chore branch with `git ls-remote`, and print the base, the entry path, the commit, the push, and the create call.
- Stay on the feature branch and write nothing.

## Acceptance Criteria
- [ ] AC-1: Finish-pr
  - Given a feature branch with no chore PR
  - When the agent runs `finish-pr --dry-run`
  - Then the list call runs, each planned step prints, and no POST runs
  - And the branch, refs, tree, and remote match their state before

## Dependencies
- None.
