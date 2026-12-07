---
title: "Requirement: REQ-005 - One event per change"
summary: "Each change emits one event with its own schema, and every reader takes any type."
status: "active"
version: "0.8.0"
---
# Requirement: REQ-005 - One event per change

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000007-full-crud-api
**Source:** US-001 (roadmap row 7)
**Priority:** must-have

## User Story

As a partner, I get a webhook with a known shape for each change I subscribe to.

## Functional Requirements
- Eight new event types: `category.created`, `category.updated`, `category.deleted`, `customer.created`, `customer.updated`, `customer.deleted`, `order.created`, and `order.status_changed`.
- Updated events carry the record and the changed fields. Deleted events carry ids only. `order.status_changed` carries the order, `from`, and `to`.
- A failed change emits no event. A `PATCH` that changes nothing emits no event.
- `/openapi.json` lists every event under `webhooks`.
- `partner-bff` lists and counts any event type, and keeps the mirror for products.

## Acceptance Criteria
- [ ] AC-5: Events
  - Given the API with a memory publisher
  - When a client makes each kind of change
  - Then exactly one event per change lands, and each matches its schema

## Dependencies
- REQ-001, REQ-003.
