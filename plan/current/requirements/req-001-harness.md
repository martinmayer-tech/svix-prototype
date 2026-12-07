---
title: "Requirement: REQ-001 - Lab harness"
summary: "A harness makes raw Svix calls, signs lab tokens, and cleans up apps."
status: "active"
version: "0.10.0"
---
# Requirement: REQ-001 - Lab harness

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000009-svix-lab
**Source:** US-001, US-002 (roadmap row 9)
**Priority:** must-have

## User Story

As the agent, I write an experiment in a few lines and leave no data behind.

## Functional Requirements
- `svix(path, init)` returns the status, the headers, and the parsed body.
- `labToken(claims)` signs an HS256 JWT with `SVIX_JWT_SECRET` and never logs it.
- `tempApp(t, body)` creates an app with a unique `lab-` uid and deletes it when the test ends.

## Acceptance Criteria
- [ ] AC-1: Harness
  - Given the live stack
  - When an experiment creates apps through the harness
  - Then the apps exist during the test and are gone after it

## Dependencies
- None.
