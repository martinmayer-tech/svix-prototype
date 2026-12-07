---
title: "Requirement: REQ-004 - Whole-path test"
summary: "A stack test drives a product change from `core-api` to a Svix message, locally and in CI."
status: "active"
version: "0.4.0"
---
# Requirement: REQ-004 - Whole-path test

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000003-kafka-to-svix
**Source:** US-001 (roadmap row 3)
**Priority:** must-have

## User Story

As a maintainer, I see the whole event path pass on each PR.

## Functional Requirements
- `npm run test:stack` starts `core-api` and `event-relay` against the live stack.
- It creates a partner application, creates a product, and waits for the Svix message.
- CI job `stack-tests` starts the stack with Docker Compose and runs the test.

## Acceptance Criteria
- [ ] AC-4: Path
  - Given the stack running
  - When the test creates a product
  - Then the partner application lists one `product.created` message with the product id within 5 seconds

## Dependencies
- REQ-001, REQ-002, REQ-003.
