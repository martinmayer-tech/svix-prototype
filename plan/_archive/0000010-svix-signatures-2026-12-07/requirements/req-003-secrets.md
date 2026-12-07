---
title: "Requirement: REQ-003 - Secrets and rotation"
summary: "Experiments prove secret sizes, the default secret, and rotation."
status: "active"
version: "0.11.0"
---
# Requirement: REQ-003 - Secrets and rotation

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000010-svix-signatures
**Source:** US-001 (roadmap row 10)
**Priority:** must-have

## User Story

As the agent, I explain how to set and rotate endpoint secrets.

## Functional Requirements
- E-021: a new endpoint gets `whsec_` and 24 random bytes.
- E-022: a custom secret needs 24 to 75 bytes and the `whsec_` prefix, else 422.
- E-023: after one rotation, deliveries carry two signatures. After two, three. Each old secret still verifies.
- E-024: rotation takes a chosen key, and refuses a short one with 422.

## Acceptance Criteria
- [ ] AC-3: Secrets
  - Given an endpoint
  - When the experiments set and rotate its secret
  - Then the sizes, codes, and signature counts match

## Dependencies
- REQ-001.
