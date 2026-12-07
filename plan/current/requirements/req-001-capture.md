---
title: "Requirement: REQ-001 - Capture server"
summary: "The harness records each delivery that Svix sends."
status: "active"
version: "0.11.0"
---
# Requirement: REQ-001 - Capture server

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000010-svix-signatures
**Source:** US-001 (roadmap row 10)
**Priority:** must-have

## User Story

As the agent, I inspect exactly what Svix sends to an endpoint.

## Functional Requirements
- `capture(t, status?)` listens on `0.0.0.0` and a random port, and closes when the test ends.
- It records the headers and the raw body of each request.
- It returns the `host.docker.internal` URL and `waitFor(n)`, which polls for up to 15 s.
- `eventType(name)` creates an event type if it is missing.

## Acceptance Criteria
- [ ] AC-1: Capture
  - Given the live stack
  - When Svix delivers a message to the capture URL
  - Then the server holds the headers and the raw body

## Dependencies
- None.
