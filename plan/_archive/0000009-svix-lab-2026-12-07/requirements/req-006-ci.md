---
title: "Requirement: REQ-006 - Lab in CI"
summary: "CI runs the experiments on the live stack."
status: "active"
version: "0.10.0"
---
# Requirement: REQ-006 - Lab in CI

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000009-svix-lab
**Source:** US-001, US-002 (roadmap row 9)
**Priority:** must-have

## User Story

As a maintainer, I see a Svix drift fail the PR.

## Functional Requirements
- `npm run test:lab` runs `src/svix-lab/experiments/*.test.ts`.
- The CI stack job runs `npm run test:lab` after the stack tests.

## Acceptance Criteria
- [ ] AC-6: CI
  - Given a PR
  - When CI runs
  - Then the stack job runs the lab and passes

## Dependencies
- REQ-005.
