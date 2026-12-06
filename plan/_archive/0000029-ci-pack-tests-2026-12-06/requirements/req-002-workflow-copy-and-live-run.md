---
title: "Requirement: REQ-002 - Workflow copy and live run"
summary: "The repo workflow copy matches the pack file, and the job passes on this PR."
status: "active"
version: "0.10.0"
---
# Requirement: REQ-002 - Workflow copy and live run

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000029-ci-pack-tests
**Source:** US-001 (backlog 0000023)
**Priority:** must-have

## User Story

As the human, I see CI fail when a pack test fails, so that no broken pack reaches `main`.

## Functional Requirements
- `.github/workflows/ravintio.yml` matches `ravintio-north-star/hooks/ravintio.yml` byte for byte.
- A test fails if the two files differ.
- The `pack-tests` job runs and passes on this feature's PR.

## Acceptance Criteria
- [ ] AC-3: Identical files
  - Given both workflow files
  - When the suite runs
  - Then a test passes only if the files match
- [ ] AC-4: Live run
  - Given this feature's PR
  - When CI runs
  - Then the `pack-tests` check run ends with `success`

## Dependencies
- REQ-001.
