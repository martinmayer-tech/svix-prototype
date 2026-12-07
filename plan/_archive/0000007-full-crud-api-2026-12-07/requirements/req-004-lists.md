---
title: "Requirement: REQ-004 - Paging and filters"
summary: "Every list pages with a cursor and takes its filters."
status: "active"
version: "0.8.0"
---
# Requirement: REQ-004 - Paging and filters

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000007-full-crud-api
**Source:** US-001 (roadmap row 7)
**Priority:** must-have

## User Story

As a partner developer, I fetch the records I need, page by page.

## Functional Requirements
- Every list takes `limit` from 1 to 100 and an opaque `cursor`, and returns `nextCursor`.
- Products filter by `status`, `categoryId`, and `q`. Categories by `q`. Customers by `country` and `q`. Orders by `status` and `customerId`.
- An unknown query field or a bad cursor gets 400.
- A list of 1000 orders answers in under 100 ms in process.

## Acceptance Criteria
- [ ] AC-4: Lists
  - Given records across each resource
  - When a client pages and filters each list
  - Then each page holds the matching records in creation order with no gaps or repeats

## Dependencies
- REQ-001, REQ-003.
