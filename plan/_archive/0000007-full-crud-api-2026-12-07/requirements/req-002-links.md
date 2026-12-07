---
title: "Requirement: REQ-002 - Links between resources"
summary: "Each link names a real record, and a record in use stays."
status: "active"
version: "0.8.0"
---
# Requirement: REQ-002 - Links between resources

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000007-full-crud-api
**Source:** US-001 (roadmap row 7)
**Priority:** must-have

## User Story

As a partner developer, I trust that every id in a record points at a real record.

## Functional Requirements
- A product takes an optional `categoryId`. An unknown category gets 409.
- An order names a real customer and real products, else 409.
- Deleting a category that a product uses, or a customer with orders, gets 409.
- `src/core-api/docs/migrations/proposed-product-category.md` records the additive field.

## Acceptance Criteria
- [ ] AC-2: Links
  - Given a category, a product in it, a customer, and an order
  - When a client deletes the category and the customer, and names unknown ids
  - Then each call gets 409 and nothing changes

## Dependencies
- REQ-001.
