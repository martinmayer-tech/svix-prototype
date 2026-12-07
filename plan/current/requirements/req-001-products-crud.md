---
title: "Requirement: REQ-001 - Products CRUD"
summary: "core-api serves create, read, list, update, and delete for products from an in-memory store."
status: "active"
version: "0.2.0"
---
# Requirement: REQ-001 - Products CRUD

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000001-core-api-skeleton
**Source:** US-001 (roadmap row 1)
**Priority:** must-have

## User Story

As a partner developer, I create and change products over HTTP. I then see the shapes that later events carry.

## Functional Requirements
- `POST /v1/products` returns 201 with the product and a `Location` header.
- `GET /v1/products/{id}` returns 200, or 404 for an unknown id.
- `PATCH /v1/products/{id}` changes the given fields and sets `updatedAt`.
- `DELETE /v1/products/{id}` returns 204, or 404 for an unknown id.
- A duplicate `sku` returns 409.

## Acceptance Criteria
- [ ] AC-1: CRUD
  - Given an empty store
  - When a test creates, reads, updates, and deletes a product
  - Then each call returns its documented status and body

## Dependencies
- None.
