---
title: "Requirement: REQ-006 - Order events live"
summary: "An order event reaches a partner receiver on the live stack, and the site shows it."
status: "active"
version: "0.8.0"
---
# Requirement: REQ-006 - Order events live

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000007-full-crud-api
**Source:** US-001 (roadmap row 7)
**Priority:** must-have

## User Story

As a maintainer, I see the new events flow end to end on each PR.

## Functional Requirements
- A stack test places and pays an order, and a receiver with no filter gets `order.created` and `order.status_changed`.
- The partner site browser test shows an order event in the feed of a partner with no filter.

## Acceptance Criteria
- [ ] AC-6: Live
  - Given the stack, the relay, and a receiver
  - When a client places and pays an order
  - Then the receiver lists both order events, and the site feed shows them

## Dependencies
- REQ-005.
