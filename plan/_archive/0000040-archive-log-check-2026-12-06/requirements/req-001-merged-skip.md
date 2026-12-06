---
title: "Requirement: REQ-001 - Merged logs skip the history checks"
summary: "build-log-check.mjs skips checks 10 and 13 on a log with a Merged: line, and every archived log passes."
status: "active"
version: "0.16.0"
---
# Requirement: REQ-001 - Merged logs skip the history checks

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000040-archive-log-check
**Source:** US-001 (backlog 0000037)
**Priority:** must-have

## User Story

As the agent, I run the log check on any archived log. A clean result then means the log is sound.

## Functional Requirements
- A `- Merged: PR #n (time)` line marks the log as merged.
- On a merged log, checks 10 and 13 skip, and the output names the skip.
- A log with no `Merged:` line runs every check as before.
- Every archived log under `plan/_archive/` passes.

## Acceptance Criteria
- [ ] AC-1: Skip
  - Given a log in git with an early `Complete` line and a `Merged:` line
  - When the check runs
  - Then it exits 0 and names the skip
- [ ] AC-2: No skip
  - Given the same log with no `Merged:` line
  - When the check runs
  - Then it reports the early `Complete` line
- [ ] AC-3: Archives
  - Given every archived log on the branch
  - When the check runs on each
  - Then each exits 0

## Dependencies
- None.
