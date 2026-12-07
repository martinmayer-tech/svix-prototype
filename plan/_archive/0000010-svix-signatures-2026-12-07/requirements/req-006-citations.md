---
title: "Requirement: REQ-006 - Knowledge and quiz"
summary: "The knowledge base and quiz bank cite each new experiment."
status: "active"
version: "0.11.0"
---
# Requirement: REQ-006 - Knowledge and quiz

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000010-svix-signatures
**Source:** US-001 (roadmap row 10)
**Priority:** must-have

## User Story

As the human, I quiz the agent on signatures.

## Functional Requirements
- `docs/knowledge/signatures.md` holds the facts.
- At least 10 new questions cite E-019 to E-028.

## Acceptance Criteria
- [ ] AC-6: Citations
  - Given the bank
  - When `bank.test.ts` runs
  - Then every new experiment has a fact and a question

## Dependencies
- REQ-002 to REQ-005.
