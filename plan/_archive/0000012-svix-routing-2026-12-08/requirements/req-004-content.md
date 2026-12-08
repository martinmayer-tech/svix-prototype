---
title: "Requirement: REQ-004 - Lists and content"
summary: "Experiments prove message lists, payload rules, and content expunge."
status: "active"
version: "0.13.0"
---
# Requirement: REQ-004 - Lists and content

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000012-svix-routing
**Source:** US-001 (roadmap row 12)
**Priority:** must-have

## User Story

As the agent, I explain how to find messages and remove their payloads.

## Functional Requirements
- E-047: lists filter by `event_types`, `channel`, `before`, and `after`. `with_content=false` returns `{}` and keeps the stored payload.
- E-048: the payload must be an object, and `payloadRetentionPeriod` takes 5 to 90 days.
- E-049: content expunge sets the payload to `{"expired":true}` and an attempt response to `EXPUNGED`.

## Acceptance Criteria
- [ ] AC-4: Content
  - Given stored messages
  - When the experiment lists and expunges them
  - Then each answer matches the rule

## Dependencies
- None.
