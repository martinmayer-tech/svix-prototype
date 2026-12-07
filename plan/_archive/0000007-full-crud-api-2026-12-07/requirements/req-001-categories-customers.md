---
title: "Requirement: REQ-001 - Categories and customers"
summary: "`core-api` serves CRUD for categories and customers with their checks."
status: "active"
version: "0.8.0"
---
# Requirement: REQ-001 - Categories and customers

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000007-full-crud-api
**Source:** US-001 (roadmap row 7)
**Priority:** must-have

## User Story

As a partner developer, I manage categories and customers through the API.

## Functional Requirements
- `/v1/categories` takes `name`, a unique lower-case `slug`, and `description`. Ids start `cat_`.
- `/v1/customers` takes a unique `email`, `name`, and a two-letter `country`. Ids start `cus_`.
- Each resource has create, get, list, `PATCH`, and delete. A duplicate slug or email gets 409.
- A bad body gets 400 with a problem body.

## Acceptance Criteria
- [ ] AC-1: Resources
  - Given an empty API
  - When a client creates, reads, changes, and deletes a category and a customer
  - Then each call answers as documented, and duplicates get 409

## Dependencies
- None.
