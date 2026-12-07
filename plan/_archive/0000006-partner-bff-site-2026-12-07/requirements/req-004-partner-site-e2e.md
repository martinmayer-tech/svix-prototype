---
title: "Requirement: REQ-004 - Partner sites end to end"
summary: "A Playwright test runs two partner sites with different filters on the live stack."
status: "active"
version: "0.7.0"
---
# Requirement: REQ-004 - Partner sites end to end

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000006-partner-bff-site
**Source:** US-001 (roadmap row 6)
**Priority:** must-have

## User Story

As a maintainer, I see each partner's site follow the live events on each PR.

## Functional Requirements
- `tests/e2e/partner-site.spec.ts` starts `core-api`, the relay, and a receiver and BFF for each of two partners.
- Partner A takes every event type. Partner B takes `product.created` only.
- A client creates, updates, and deletes a product. A's site shows the new price in sync, then drops it. B's site shows the old price as different, then missing.
- An axe scan finds no serious or critical issue.

## Acceptance Criteria
- [ ] AC-5: E2E
  - Given the stack and two partner pairs
  - When a client creates, updates, and deletes a product
  - Then each site shows the state that its filter allows, with the right sync mark

## Dependencies
- REQ-003.
