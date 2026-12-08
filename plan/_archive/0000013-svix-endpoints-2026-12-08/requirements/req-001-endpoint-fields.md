---
title: "Requirement: REQ-001 - Endpoint fields"
summary: "Experiments prove endpoint create rules, `PUT`, `PATCH`, and delete."
status: "active"
version: "0.14.0"
---
# Requirement: REQ-001 - Endpoint fields

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000013-svix-endpoints
**Source:** US-001 (roadmap row 13)
**Priority:** must-have

## User Story

As the agent, I explain each endpoint field and how an update treats it.

## Functional Requirements
- E-052: a uid is unique per app, and the URL needs http or https. Metadata values are strings, `throttleRate` is at least 1, and `version` defaults to 1.
- E-058: `PUT` clears the fields it does not name but keeps custom headers. `PATCH` changes the named fields. Delete answers 204.

## Acceptance Criteria
- [ ] AC-1: Fields
  - Given an endpoint
  - When the experiment creates, replaces, and deletes it
  - Then each answer matches the rule

## Dependencies
- None.
