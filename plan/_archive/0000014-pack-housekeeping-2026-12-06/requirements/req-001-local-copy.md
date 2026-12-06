---
title: "Requirement: REQ-001 - Local copy of pack edits"
summary: "The P0 gate names the real pack trees, P2 copies pack edits to .claude/, and P3 diffs the trees."
status: "active"
version: "0.6.0"
---
# Requirement: REQ-001 - Local copy of pack edits

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000014-pack-housekeeping
**Source:** US-001 (backlog 0000008)
**Priority:** must-have

## User Story

As the agent, I keep `.claude/` in step with each pack edit, so that hooks and skills run the new text.

## Functional Requirements
- Rule `p0-gate-pack-paths` lists `ravintio-north-star/` and `.claude/`. It names `src/ravintio-north-star/` only for a repo that holds it.
- `ravintio-implement` copies each changed file under `skills/` or `hooks/enforcement/` to the same path under `.claude/`.
- P3 runs `diff -rq` on both tree pairs. Only `.ravintio-manifest` may differ.

## Acceptance Criteria
- [ ] AC-1: Real pack trees
  - Given `orchestrator-p0-gate.md`
  - When a reader opens rule `p0-gate-pack-paths`
  - Then it names `.claude/` and doesn't call `src/ravintio-north-star/` a tree of every repo
- [ ] AC-2: Copy and diff
  - Given `ravintio-implement` and `ravintio-validate-and-accept`
  - When a run edits a pack skill or hook
  - Then P2 copies it to `.claude/`, and P3 diffs the trees

## Dependencies
- None.
