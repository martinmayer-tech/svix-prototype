---
title: "Requirement: REQ-001 - Planned capture server"
summary: "The capture server answers each request by a plan."
status: "active"
version: "0.12.0"
---
# Requirement: REQ-001 - Planned capture server

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000011-svix-delivery
**Source:** US-001 (roadmap row 11)
**Priority:** must-have

## User Story

As the agent, I make an endpoint fail, succeed, redirect, or hang on cue.

## Functional Requirements
- `capture(t, plan)` takes a status or a function of the request index.
- The function returns a status or `{ status, delayMs, location }`.
- Closing the server also closes open sockets, so a hung request ends with the test.

## Acceptance Criteria
- [ ] AC-1: Plan
  - Given a capture server with a plan
  - When requests arrive
  - Then each answer follows the plan

## Dependencies
- None.
