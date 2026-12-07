---
title: "Requirement: REQ-003 - Event type catalogue"
summary: "`GET /event-types` shows each event type with its description and schema."
status: "active"
version: "0.6.0"
---
# Requirement: REQ-003 - Event type catalogue

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000005-partner-portal
**Source:** US-001 (roadmap row 5)
**Priority:** must-have

## User Story

As a partner developer, I read each payload shape before I pick it.

## Functional Requirements
- The page lists each Svix event type with its description and the JSON schema of version 1.

## Acceptance Criteria
- [ ] AC-3: Catalogue
  - Given a signed-in partner
  - When the partner opens `/event-types`
  - Then the page shows the three types with their schemas

## Dependencies
- REQ-001.
