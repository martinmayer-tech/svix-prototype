---
title: "Requirement: REQ-001 - Branch reset script"
summary: "A script runs the post-squash branch reset, and a test drives both push paths against a bare remote."
status: "active"
version: "0.8.0"
---
# Requirement: REQ-001 - Branch reset script

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000021-lease-push-test
**Source:** US-001 (backlog 0000017)
**Priority:** must-have

## User Story

As the agent, I reset the session branch with one tested script, so that both push paths work on any host.

## Functional Requirements
- `branch-reset.mjs <branch> [--remote origin] [--base main]` exits 2 on a dirty tree and pushes nothing.
- It runs `git fetch --prune` and `git checkout -B {branch} {remote}/{base}`.
- If `git ls-remote --heads` finds the branch, it pushes with `--force-with-lease`. Otherwise it pushes with `-u` and no force.
- It prints `branch-reset: lease` or `branch-reset: upstream`.

## Acceptance Criteria
- [ ] AC-1: Lease path
  - Given a bare remote that still holds the branch at an old commit
  - When the script runs
  - Then the remote branch points at the base commit
- [ ] AC-2: Upstream path
  - Given a bare remote with no such branch
  - When the script runs
  - Then the remote gains the branch at the base commit
- [ ] AC-3: Dirty tree
  - Given a working tree with an uncommitted change
  - When the script runs
  - Then it exits 2 and the remote stays as it was

## Dependencies
- None.
