---
title: "Requirement: REQ-003 - Problem details and paging"
summary: "Errors use RFC 9457 problem details, and lists page with limit and cursor."
status: "active"
version: "0.2.0"
---
# Requirement: REQ-003 - Problem details and paging

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000001-core-api-skeleton
**Source:** US-001 (roadmap row 1)
**Priority:** must-have

## User Story

As a partner developer, I handle every error the same way and page through large lists.

## Functional Requirements
- Each 4xx response has `Content-Type: application/problem+json` with `type`, `title`, `status`, and `detail`.
- `GET /v1/products` takes `limit` from 1 to 100 and an opaque `cursor`.
- The list returns `items` and `nextCursor`, which is null on the last page.
- The schemas refuse unknown body fields.

## Acceptance Criteria
- [ ] AC-3: Errors and paging
  - Given five products
  - When a test lists with `limit=2` and sends a bad body
  - Then three pages return all five, and the bad body returns a 400 problem

## Dependencies
- REQ-001.
