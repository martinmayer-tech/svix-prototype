---
title: "Requirement: REQ-002 - Success and failure"
summary: "Experiments prove which answers count as success or failure."
status: "active"
version: "0.12.0"
---
# Requirement: REQ-002 - Success and failure

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000011-svix-delivery
**Source:** US-001 (roadmap row 11)
**Priority:** must-have

## User Story

As the agent, I explain what a receiver must answer.

## Functional Requirements
- E-029: 200, 202, and 204 each count as success, status 0.
- E-030: 400 and 500 each count as failure, status 2, and get a retry.
- E-031: Svix does not follow a 301. It records a failure and retries.

## Acceptance Criteria
- [ ] AC-2: Outcomes
  - Given endpoints with planned answers
  - When Svix delivers one message
  - Then each attempt status matches

## Dependencies
- REQ-001.
