---
title: "Requirement: REQ-001 - Deleted branch reset"
summary: "The loop resets the session branch whether or not CI has deleted it, and never races the cleanup job."
status: "active"
version: "0.4.0"
---
# Requirement: REQ-001 - Deleted branch reset

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000012-deleted-branch-reset
**Source:** US-001 (backlog 0000002)
**Priority:** must-have

## User Story

As the agent, I reset the session branch after each squash, so that the loop goes on with no stop.

## Functional Requirements
- Step 5 waits for the latest run on the PR head to end, for up to 5 minutes. That run is the close run that holds the cleanup job.
- The agent fetches with `--prune` and resets the local branch to `origin/main` with `git checkout -B`.
- If `git ls-remote --heads origin {branch}` finds the branch, the agent pushes with `--force-with-lease`.
- If the remote branch is gone, the agent pushes with `-u` and no force.
- ADR-0008 gains a revision for the deleted-branch case.

## Acceptance Criteria
- [ ] AC-1: Wait first
  - Given `skills/ravintio-north-star/SKILL.md` Step 5
  - When a reader opens the branch reset item
  - Then it waits for the close run before any push
- [ ] AC-2: Push by remote state
  - Given the same item
  - When the remote branch is gone
  - Then the agent pushes with `-u` and no force
  - But when the branch exists, the agent keeps the lease push
- [ ] AC-3: Decision record
  - Given `docs/adr/0008-session-branches.md`
  - When a reader opens its revision section
  - Then it names the deleted-branch case and ADR-0016

## Dependencies
- None.
