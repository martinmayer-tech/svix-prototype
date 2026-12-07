---
title: "Requirement: REQ-002 - Product events"
summary: "`core-api` publishes one event per product change, and each type has its own JSON Schema."
status: "active"
version: "0.4.0"
---
# Requirement: REQ-002 - Product events

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000003-kafka-to-svix
**Source:** US-001 (roadmap row 3)
**Priority:** must-have

## User Story

As a partner, I get a payload whose shape depends on the event type.

## Functional Requirements
- `product.created` carries `data.product`. `product.updated` carries `data.product` and `data.changed`. `product.deleted` carries `data.id` and `data.sku`.
- Each event has `id`, `type`, `occurredAt`, and `data`, and matches its type's schema.
- With `KAFKA_BROKERS` set, events go to topic `core-api.product-events`, keyed by product id. Without it, a memory publisher keeps them.
- A failed publish goes to the log and the `events.publish_failed` counter. The API call still succeeds.

## Acceptance Criteria
- [ ] AC-2: Events
  - Given `core-api` with a memory publisher
  - When a test creates, updates, and deletes a product
  - Then three events arrive in order, and each matches its schema

## Dependencies
- None.
