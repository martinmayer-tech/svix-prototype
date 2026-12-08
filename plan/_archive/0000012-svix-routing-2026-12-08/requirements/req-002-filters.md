---
title: "Requirement: REQ-002 - Filters and channels"
summary: "Experiments prove event type filters and channel routing."
status: "active"
version: "0.13.0"
---
# Requirement: REQ-002 - Filters and channels

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000012-svix-routing
**Source:** US-001 (roadmap row 12)
**Priority:** must-have

## User Story

As the agent, I explain which endpoint gets which message.

## Functional Requirements
- E-043: an endpoint with `eventTypes` gets only those types. An unknown type or an empty list gets 422.
- E-044: a channel endpoint gets only messages that share a channel. A message allows 5 channels and an endpoint 10.
- E-045: `/msg/{id}/endpoint` lists only the endpoints a message routes to.

## Acceptance Criteria
- [ ] AC-2: Routing
  - Given filtered and channel endpoints
  - When messages arrive
  - Then each endpoint gets only its messages

## Dependencies
- REQ-001.
