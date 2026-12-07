---
title: "Requirement: REQ-004 - Live delivery"
summary: "Svix delivers a product event to two receivers with different auth options, and fails the delivery to a wrong token."
status: "active"
version: "0.5.0"
---
# Requirement: REQ-004 - Live delivery

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000004-partner-receiver
**Source:** US-001 (roadmap row 4)
**Priority:** must-have

## User Story

As a maintainer, I see Svix deliver to real partner APIs on each PR.

## Functional Requirements
- Svix reaches host processes through `host.docker.internal`.
- The stack test runs two receivers, with bearer and API-key auth, and registers each in Svix with its secret, event types, and header.
- A product create reaches both. An endpoint with a wrong token shows a failed attempt with response 401.

## Acceptance Criteria
- [ ] AC-5: Live
  - Given the stack and two receivers
  - When the test creates a product
  - Then both receivers list the event, and Svix records a 401 for the wrong token

## Dependencies
- REQ-001, REQ-002.
