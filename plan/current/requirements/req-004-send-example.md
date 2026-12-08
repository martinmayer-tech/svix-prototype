---
title: "Requirement: REQ-004 - Send example"
summary: "Experiments prove `send-example`."
status: "active"
version: "0.14.0"
---
# Requirement: REQ-004 - Send example

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000013-svix-endpoints
**Source:** US-001 (roadmap row 13)
**Priority:** must-have

## User Story

As the agent, I explain how a partner tests an endpoint.

## Functional Requirements
- E-059: `send-example` sends the first schema example. A type without examples gets 400 `invalid_scheme`, and an unknown type 404.

## Acceptance Criteria
- [ ] AC-4: Example
  - Given an endpoint
  - When the experiment calls `send-example`
  - Then the receiver gets the example

## Dependencies
- REQ-001.
