---
title: "Requirement: REQ-004 - System test harness and CI"
summary: "npm test runs the system API tests, and a CI job runs them on every PR."
status: "active"
version: "0.2.0"
---
# Requirement: REQ-004 - System test harness and CI

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000001-core-api-skeleton
**Source:** US-001 (roadmap row 1)
**Priority:** must-have

## User Story

As the agent, I run one command to test every service. CI then runs the same command.

## Functional Requirements
- `npm test` at the root runs each workspace's tests.
- `npm run typecheck` runs `tsc --noEmit`.
- CI job `app-tests` runs `npm ci`, the type check, and `npm test`.
- `product.yml` sets `baselineCommand` to `npm test`.

## Acceptance Criteria
- [ ] AC-4: Harness
  - Given a clean clone
  - When the agent runs `npm ci` and `npm test`
  - Then the system tests run and pass

## Dependencies
- REQ-001 to REQ-003.
