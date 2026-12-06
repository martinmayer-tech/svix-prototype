---
title: "Requirement: REQ-001 - CI wait script"
summary: "A script waits for the PR check runs or the close run and exits by the result."
status: "active"
version: "0.11.0"
---
# Requirement: REQ-001 - CI wait script

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000030-post-squash-script
**Source:** US-001 (backlog 0000024)
**Priority:** must-have

## User Story

As the human, I see each run wait for CI the same way, so that no squash goes ahead early.

## Functional Requirements
- `scripts/ci-wait.mjs checks <sha> --repo <owner/repo>` waits while a check run is `queued` or `in_progress`.
- It exits 0 when every run passes or skips, 1 when one fails, and 3 when no run starts before the time-out.
- `scripts/ci-wait.mjs close <sha> --repo <owner/repo>` waits until the head has two runs or more and none is open.
- `--timeout-min` and `--interval-s` set the limits. A bad argument exits 2.

## Acceptance Criteria
- [ ] AC-1: Check runs
  - Given fake check-run output
  - When `ci-wait.mjs checks` runs
  - Then it exits 0 for all passed, 1 for a failure, and 3 for no run in time
- [ ] AC-2: Close run
  - Given fake run-list output
  - When `ci-wait.mjs close` runs
  - Then it exits 0 once the close run ends, and 3 on time-out

## Dependencies
- None.
