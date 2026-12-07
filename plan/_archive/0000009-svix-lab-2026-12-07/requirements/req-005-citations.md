---
title: "Requirement: REQ-005 - Knowledge base and quiz bank"
summary: "Each fact and each quiz answer cites an experiment that exists."
status: "active"
version: "0.10.0"
---
# Requirement: REQ-005 - Knowledge base and quiz bank

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000009-svix-lab
**Source:** US-001, US-002 (roadmap row 9)
**Priority:** must-have

## User Story

As the human, I quiz the agent and trace each answer to a test.

## Functional Requirements
- `src/svix-lab/docs/knowledge/` holds one file per topic. Each fact line ends with its experiment ids.
- `src/svix-lab/quiz/bank.json` holds at least 20 questions for these topics.
- `src/svix-lab/tests/bank.test.ts` fails on a duplicate id, a missing experiment, or an experiment with no citation.

## Acceptance Criteria
- [ ] AC-5: Citations
  - Given the bank and the knowledge base
  - When the unit test runs
  - Then every citation names an existing experiment

## Dependencies
- REQ-002, REQ-003, REQ-004.
