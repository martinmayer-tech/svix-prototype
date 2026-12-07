---
title: "Requirement: REQ-003 - Orders and status steps"
summary: "`/v1/orders` creates orders with priced lines and moves them through the status steps."
status: "active"
version: "0.8.0"
---
# Requirement: REQ-003 - Orders and status steps

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000007-full-crud-api
**Source:** US-001 (roadmap row 7)
**Priority:** must-have

## User Story

As a partner, I follow each order from placed to shipped.

## Functional Requirements
- `POST /v1/orders` takes `customerId` and 1 to 50 lines of `productId` and `quantity`.
- Each line copies the product's price and currency. Lines must share one currency, else 400. `totalMinor` is the sum of the lines.
- `POST /v1/orders/{id}/status` moves `pending` to `paid` or `cancelled`, and `paid` to `shipped` or `cancelled`. Any other step gets 409.
- Orders have no delete and no `PATCH`.

## Acceptance Criteria
- [ ] AC-3: Orders
  - Given a customer and two products
  - When a client places, pays, and ships an order, then tries a step back
  - Then the total matches the lines, each step answers 200, and the step back gets 409

## Dependencies
- REQ-001, REQ-002.
