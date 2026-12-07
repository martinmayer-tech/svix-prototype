---
title: "Requirement: REQ-002 - OpenAPI spec"
summary: "core-api publishes an OpenAPI 3.1 spec built from its route schemas."
status: "active"
version: "0.2.0"
---
# Requirement: REQ-002 - OpenAPI spec

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000001-core-api-skeleton
**Source:** US-001 (roadmap row 1)
**Priority:** must-have

## User Story

As a partner developer, I read one spec. I then generate a client or check my calls.

## Functional Requirements
- `GET /openapi.json` returns an OpenAPI 3.1 document.
- The document lists every route with its request and response schemas.

## Acceptance Criteria
- [ ] AC-2: Spec
  - Given a running service
  - When a test reads `/openapi.json`
  - Then it is OpenAPI 3.1 and lists each route and method

## Dependencies
- REQ-001.
