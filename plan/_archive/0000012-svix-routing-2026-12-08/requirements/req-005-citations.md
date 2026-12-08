---
title: "Requirement: REQ-005 - Knowledge and quiz"
summary: "The knowledge base and quiz bank cite each new experiment."
status: "active"
version: "0.13.0"
---
# Requirement: REQ-005 - Knowledge and quiz

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000012-svix-routing
**Source:** US-001 (roadmap row 12)
**Priority:** must-have

## User Story

As the human, I quiz the agent on routing.

## Functional Requirements
- `docs/knowledge/routing.md` holds the facts.
- At least 10 new questions cite E-040 to E-051.

## Acceptance Criteria
- [ ] AC-5: Citations
  - Given the bank
  - When `bank.test.ts` runs
  - Then every new experiment has a fact and a question

## Dependencies
- REQ-001 to REQ-004.
