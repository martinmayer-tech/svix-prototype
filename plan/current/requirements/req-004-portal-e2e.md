---
title: "Requirement: REQ-004 - Portal end to end"
summary: "A Playwright test registers a live receiver through the portal and sees a successful delivery."
status: "active"
version: "0.6.0"
---
# Requirement: REQ-004 - Portal end to end

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000005-partner-portal
**Source:** US-001 (roadmap row 5)
**Priority:** must-have

## User Story

As a maintainer, I see the portal flow work in a real browser on each PR.

## Functional Requirements
- `tests/e2e/portal.spec.ts` signs in, adds an endpoint with bearer auth, reads the signing secret, and starts a receiver with it.
- It creates a product through `core-api`, then sees a 204 attempt on the endpoint page.
- An axe scan of each page finds no serious or critical issue.
- CI job `stack-tests` runs it in the Playwright 1.63.0 image.

## Acceptance Criteria
- [ ] AC-5: E2E
  - Given the stack, core-api, the relay, and the portal
  - When Playwright drives the flow
  - Then the endpoint page lists a successful attempt, and the receiver lists the event

## Dependencies
- REQ-002, REQ-003.
