---
title: "Requirement: REQ-001 - Register in the portal"
summary: "One browser test registers a Basic endpoint in the portal and opens the partner site."
status: "active"
version: "0.9.0"
---
# Requirement: REQ-001 - Register in the portal

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000008-e2e-and-mac-run
**Source:** US-001, US-002 (roadmap row 8)
**Priority:** must-have

## User Story

As a partner, I register an endpoint in the portal and see my webhooks on my site.

## Functional Requirements
- The test signs in as a random partner and adds a Basic endpoint for product, customer, and order events.
- The test leaves out every category event type.
- It reads the signing secret from the page and starts the receiver and the BFF with it.
- The credential never shows on the page after save.

## Acceptance Criteria
- [ ] AC-1: Registration
  - Given the stack, the portal, core-api, and the relay
  - When a partner signs in and adds a Basic endpoint
  - Then the page shows the signing secret, and the partner site opens

## Dependencies
- None.
