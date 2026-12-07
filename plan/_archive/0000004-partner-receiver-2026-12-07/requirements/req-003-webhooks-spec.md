---
title: "Requirement: REQ-003 - Webhooks in the API spec"
summary: "The `core-api` OpenAPI spec lists each event type under `webhooks` with its payload schema."
status: "active"
version: "0.5.0"
---
# Requirement: REQ-003 - Webhooks in the API spec

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000004-partner-receiver
**Source:** US-001 (roadmap row 4)
**Priority:** must-have

## User Story

As a partner developer, I read each webhook's payload shape in the same spec as the API.

## Functional Requirements
- `/openapi.json` gains `webhooks` with `product.created`, `product.updated`, and `product.deleted`.
- Each has one `post` whose request body schema is the event schema.

## Acceptance Criteria
- [ ] AC-4: Spec
  - Given core-api running
  - When a test reads `/openapi.json`
  - Then `webhooks` holds the three event types with their schemas

## Dependencies
- None.
