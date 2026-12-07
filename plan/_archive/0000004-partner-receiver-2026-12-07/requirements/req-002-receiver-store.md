---
title: "Requirement: REQ-002 - Receiver store"
summary: "The receiver keeps each accepted webhook once per `svix-id` and lists them."
status: "active"
version: "0.5.0"
---
# Requirement: REQ-002 - Receiver store

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000004-partner-receiver
**Source:** US-001 (roadmap row 4)
**Priority:** must-have

## User Story

As a partner, I see each webhook once, even when Svix retries.

## Functional Requirements
- An accepted webhook returns 204 and lands in memory with `svixId`, `eventType`, `receivedAt`, and `payload`.
- A second webhook with the same `svix-id` returns 204 and adds nothing.
- `GET /v1/webhooks` lists them newest first.
- `/openapi.json` documents both routes.

## Acceptance Criteria
- [ ] AC-3: Store
  - Given a receiver
  - When a test posts one valid webhook twice
  - Then `GET /v1/webhooks` lists it once

## Dependencies
- REQ-001.
