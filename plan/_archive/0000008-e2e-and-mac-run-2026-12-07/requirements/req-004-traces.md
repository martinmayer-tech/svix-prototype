---
title: "Requirement: REQ-004 - Traces in OpenObserve"
summary: "OpenObserve holds spans from each service in the journey."
status: "active"
version: "0.9.0"
---
# Requirement: REQ-004 - Traces in OpenObserve

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000008-e2e-and-mac-run
**Source:** US-001, US-002 (roadmap row 8)
**Priority:** must-have

## User Story

As a maintainer, I see that every service sends traces to the one local backend.

## Functional Requirements
- `tests/e2e/traces.ts` searches OpenObserve with SQL for the service names with spans since the test start.
- The list must hold `core-api`, `event-relay`, `partner-receiver`, `partner-bff`, `partner-portal`, and `svix-server`.
- The helper reads the auth header from `.env.local` and never logs it.

## Acceptance Criteria
- [ ] AC-4: Traces
  - Given the journey above
  - When the test searches OpenObserve
  - Then each of the six services has spans since the test start

## Dependencies
- REQ-002.
