---
title: "Requirement: REQ-005 - SDK checks"
summary: "Experiments prove what the JS SDK `Webhook` class checks."
status: "active"
version: "0.11.0"
---
# Requirement: REQ-005 - SDK checks

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000010-svix-signatures
**Source:** US-001 (roadmap row 10)
**Priority:** must-have

## User Story

As the agent, I explain the SDK's guarantees and gaps.

## Functional Requirements
- E-026: the SDK verifies `v1` and throws on a `v1a`-only header.
- E-027: the SDK allows 300 s of skew each way and refuses a changed body.
- E-028: the SDK also reads `webhook-id`, `webhook-timestamp`, and `webhook-signature`.

## Acceptance Criteria
- [ ] AC-5: SDK
  - Given captured deliveries
  - When the SDK verifies them
  - Then each pass and refusal matches

## Dependencies
- REQ-002.
