---
title: "Requirement: REQ-005 - Agent merge"
summary: "The agent merges its own PR through one allowed command shape."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-005 - Agent merge

**Skill:** [plan](../../../ravintio-zero/skills/ravintio-plan/SKILL.md)
**Feature:** 0000001-ravintio-north-star
**Source:** US-005
**Priority:** must-have

## User Story

As the agent, I squash-merge my PR into `main` after a clean P3 and green CI, so that the next feature builds on it.

## Functional Requirements
- `merge-guard.mjs` allows exactly two shapes:
  - `gh pr merge {n} --squash`, with optional `--delete-branch`
  - `gh api -X PUT repos/{owner}/{repo}/pulls/{n}/merge -f merge_method=squash`
- `merge-guard.mjs` blocks every other merge, including chained commands and other merge methods.
- The ship skill raises the PR, waits for green checks, then merges.
- If no check run starts within 10 minutes, ship stops with `Blocked:`.
- `check-pr-into-main.mjs` also passes `claude/` and `ccr-` heads.
- After the merge, ship resets a reused session branch to `origin/main` with `--force-with-lease`.

## Acceptance Criteria
- [ ] AC-1: Allowed shapes pass
  - Given each allowed shape
  - When `merge-guard` reads it
  - Then it exits 0
- [ ] AC-2: Near misses blocked
  - Given a rebase merge, a merge commit, a chained command, or a raw API merge call
  - When `merge-guard` reads it
  - Then it exits 2
- [ ] AC-3: Session branches pass
  - Given a PR head `ccr-abc` or `claude/x`
  - When `check-pr-into-main` runs
  - Then it exits 0

## Dependencies
- REQ-008 for the final paths.
