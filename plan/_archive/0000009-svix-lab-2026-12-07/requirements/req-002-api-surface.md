---
title: "Requirement: REQ-002 - API surface"
summary: "Experiments prove the health routes, the server version, and the route count."
status: "active"
version: "0.10.0"
---
# Requirement: REQ-002 - API surface

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000009-svix-lab
**Source:** US-001, US-002 (roadmap row 9)
**Priority:** must-have

## User Story

As the agent, I state what this Svix server serves.

## Functional Requirements
- E-001: `/health` answers 200 with database, queue, and cache status. `/health/ping` answers 204.
- E-002: the server is 1.105.0, its OpenAPI spec reports 1.1.1, and it lists 27 routes.

## Acceptance Criteria
- [ ] AC-2: Surface
  - Given the live stack
  - When the experiments call the health and spec routes
  - Then each answer matches the facts above

## Dependencies
- REQ-001.
