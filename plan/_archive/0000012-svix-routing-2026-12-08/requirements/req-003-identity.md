---
title: "Requirement: REQ-003 - Idempotency and identity"
summary: "Experiments prove message idempotency, `eventId`, and inline apps."
status: "active"
version: "0.13.0"
---
# Requirement: REQ-003 - Idempotency and identity

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000012-svix-routing
**Source:** US-001 (roadmap row 12)
**Priority:** must-have

## User Story

As the agent, I explain how a sender avoids duplicate messages.

## Functional Requirements
- E-046: a repeated `idempotency-key` replays the first message, a repeated `eventId` gets 409, and `GET /msg/{eventId}` works.
- E-051: an `application` body on a message creates the app named in the path.

## Acceptance Criteria
- [ ] AC-3: Identity
  - Given a sender that retries
  - When it sends again
  - Then Svix keeps one message

## Dependencies
- None.
