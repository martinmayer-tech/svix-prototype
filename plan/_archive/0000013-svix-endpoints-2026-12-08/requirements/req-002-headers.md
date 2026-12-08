---
title: "Requirement: REQ-002 - Custom headers"
summary: "Experiments prove custom headers, hidden headers, and forbidden headers."
status: "active"
version: "0.14.0"
---
# Requirement: REQ-002 - Custom headers

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000013-svix-endpoints
**Source:** US-001 (roadmap row 13)
**Priority:** must-have

## User Story

As the agent, I explain how to send partner auth headers through Svix.

## Functional Requirements
- E-053: custom headers reach the receiver. `GET` hides `Authorization` and lists it under `sensitive`.
- E-054: the `svix-` prefix, `Content-Type`, and `User-Agent` get 422.
- E-055: `PATCH` adds a header, and a `null` value removes one.

## Acceptance Criteria
- [ ] AC-2: Headers
  - Given an endpoint with headers
  - When Svix delivers
  - Then the receiver gets each header

## Dependencies
- REQ-001.
