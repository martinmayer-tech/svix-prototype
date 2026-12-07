---
title: "Requirement: REQ-002 - Product mirror and sync"
summary: "The BFF builds a product mirror from the webhooks and checks each product against `core-api`."
status: "active"
version: "0.7.0"
---
# Requirement: REQ-002 - Product mirror and sync

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000006-partner-bff-site
**Source:** US-001 (roadmap row 6)
**Priority:** must-have

## User Story

As a partner, I trust that my copy of the catalogue matches the source.

## Functional Requirements
- `GET /api/products` applies events in `occurredAt` order. Created and updated set the product. Deleted removes it.
- Each product carries `sync`: `in-sync`, `different`, `missing`, or `unknown`, from `GET /v1/products/{id}` on `core-api`.
- The sync calls run in parallel, each with a 2 s timeout.

## Acceptance Criteria
- [ ] AC-2: Mirror
  - Given a BFF with a fake receiver and a fake core API
  - When events arrive out of order and some products differ or are gone
  - Then the mirror holds the latest state, drops deleted products, and marks each sync state

## Dependencies
- REQ-001.
