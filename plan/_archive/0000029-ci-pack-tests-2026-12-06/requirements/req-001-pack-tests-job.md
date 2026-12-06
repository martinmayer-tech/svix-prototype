---
title: "Requirement: REQ-001 - Pack tests job"
summary: "A CI job runs the pack suite on every open or updated PR, with read-only scope."
status: "active"
version: "0.10.0"
---
# Requirement: REQ-001 - Pack tests job

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000029-ci-pack-tests
**Source:** US-001 (backlog 0000023)
**Priority:** must-have

## User Story

As the human, I see CI fail when a pack test fails, so that no broken pack reaches `main`.

## Functional Requirements
- `ravintio-north-star/hooks/ravintio.yml` holds a `pack-tests` job.
- The job checks out with the pinned checkout action and `persist-credentials: false`.
- The job runs `node --test ravintio-north-star/tests/*.test.mjs`.
- The job runs on an open or updated PR, skips the close event, and has `contents: read`.

## Acceptance Criteria
- [ ] AC-1: Command
  - Given the pack workflow
  - When a reader opens the `pack-tests` job
  - Then its last step runs `node --test ravintio-north-star/tests/*.test.mjs`
- [ ] AC-2: Trigger and scope
  - Given the `pack-tests` job
  - When a PR closes
  - Then the job skips, and on any other PR event it runs with `contents: read`

## Dependencies
- None.
