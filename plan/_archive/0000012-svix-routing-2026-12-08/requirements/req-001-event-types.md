---
title: "Requirement: REQ-001 - Event types"
summary: "Experiments prove event type rules, schemas, archiving, and expunge."
status: "active"
version: "0.13.0"
---
# Requirement: REQ-001 - Event types

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000012-svix-routing
**Source:** US-001 (roadmap row 12)
**Priority:** must-have

## User Story

As the agent, I explain how to define and retire an event type.

## Functional Requirements
- E-040: a name matches `[a-zA-Z0-9-_.]`, a type needs a description, and a duplicate gets 409 `event_type_exists`.
- E-041: `PATCH` sets `deprecated`, and `PUT` on a missing name creates the type.
- E-042: Svix stores a schema but accepts a payload that breaks it, and accepts an unknown event type.
- E-050: delete archives a type, a new create unarchives it, and `expunge=true` removes it.

## Acceptance Criteria
- [ ] AC-1: Types
  - Given an event type
  - When the experiment creates, changes, and deletes it
  - Then each answer matches the rule

## Dependencies
- None.
