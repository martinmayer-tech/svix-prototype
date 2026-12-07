---
title: "Requirement: REQ-006 - Knowledge and quiz"
summary: "The knowledge base and quiz bank cite each new experiment."
status: "active"
version: "0.12.0"
---
# Requirement: REQ-006 - Knowledge and quiz

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000011-svix-delivery
**Source:** US-001 (roadmap row 11)
**Priority:** must-have

## User Story

As the human, I quiz the agent on delivery.

## Functional Requirements
- `docs/knowledge/delivery.md` holds the facts.
- At least 10 new questions cite E-029 to E-039.

## Acceptance Criteria
- [ ] AC-6: Citations
  - Given the bank
  - When `bank.test.ts` runs
  - Then every new experiment has a fact and a question

## Dependencies
- REQ-002 to REQ-005.
