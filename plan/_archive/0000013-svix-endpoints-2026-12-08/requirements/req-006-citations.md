---
title: "Requirement: REQ-006 - Knowledge and quiz"
summary: "The knowledge base and quiz bank cite each new experiment."
status: "active"
version: "0.14.0"
---
# Requirement: REQ-006 - Knowledge and quiz

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000013-svix-endpoints
**Source:** US-001 (roadmap row 13)
**Priority:** must-have

## User Story

As the human, I quiz the agent on endpoints.

## Functional Requirements
- `docs/knowledge/endpoints.md` holds the facts.
- At least 10 new questions cite E-052 to E-062.

## Acceptance Criteria
- [ ] AC-6: Citations
  - Given the bank
  - When `bank.test.ts` runs
  - Then every new experiment has a fact and a question

## Dependencies
- REQ-001 to REQ-005.
