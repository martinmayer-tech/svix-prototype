---
title: "Requirement: REQ-004 - Timeout and attempts"
summary: "Experiments prove the 30 s timeout and the attempt fields."
status: "active"
version: "0.12.0"
---
# Requirement: REQ-004 - Timeout and attempts

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000011-svix-delivery
**Source:** US-001 (roadmap row 11)
**Priority:** must-have

## User Story

As the agent, I explain what Svix records for each attempt.

## Functional Requirements
- E-034: a request that hangs fails after 30 s, with status code 0 and `request timed out`.
- E-035: an attempt holds the documented fields, the response body, and `triggerType` 0 for scheduled attempts.

## Acceptance Criteria
- [ ] AC-4: Timeout
  - Given a hung endpoint
  - When Svix delivers
  - Then the attempt fails at 30 s

## Dependencies
- REQ-001.
