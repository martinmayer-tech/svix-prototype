---
title: "Requirement: REQ-003 - Deliveries in the portal"
summary: "The portal endpoint page shows a succeeded attempt for each webhook."
status: "active"
version: "0.9.0"
---
# Requirement: REQ-003 - Deliveries in the portal

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000008-e2e-and-mac-run
**Source:** US-001, US-002 (roadmap row 8)
**Priority:** must-have

## User Story

As a partner, I check in the portal that my endpoint took each delivery.

## Functional Requirements
- The test reloads the endpoint page until it shows five succeeded attempts, for up to 20 s.

## Acceptance Criteria
- [ ] AC-3: Deliveries
  - Given the journey above
  - When the partner opens the endpoint page
  - Then the page lists five succeeded attempts

## Dependencies
- REQ-002.
