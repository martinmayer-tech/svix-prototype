---
title: "Requirement: REQ-003 - Retry timing"
summary: "Experiments prove the first retry delays and that a success ends retries."
status: "active"
version: "0.12.0"
---
# Requirement: REQ-003 - Retry timing

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000011-svix-delivery
**Source:** US-001 (roadmap row 11)
**Priority:** must-have

## User Story

As the agent, I explain when a failed webhook comes again.

## Functional Requirements
- E-032: the first retry comes 3 to 10 s after the first failure. After the second failure, `nextAttempt` sits 4 to 6 min later.
- E-033: a success on the retry ends the retries, so the endpoint gets two requests.

## Acceptance Criteria
- [ ] AC-3: Retries
  - Given a failing endpoint
  - When Svix retries
  - Then the delays fall in the windows

## Dependencies
- REQ-001.
