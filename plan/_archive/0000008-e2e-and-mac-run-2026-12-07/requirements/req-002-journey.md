---
title: "Requirement: REQ-002 - Follow an order on the site"
summary: "Product, customer, and order changes show on the partner site. Category changes do not."
status: "active"
version: "0.9.0"
---
# Requirement: REQ-002 - Follow an order on the site

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000008-e2e-and-mac-run
**Source:** US-001, US-002 (roadmap row 8)
**Priority:** must-have

## User Story

As a partner, I see each webhook I asked for on my site.

## Functional Requirements
- The test creates a category, a product, a customer, and an order. It pays and ships the order, then renames the category.
- The site feed shows five webhooks and no category event.
- The product row shows the price and `In sync`.
- Every page in the journey has no serious or critical axe finding.

## Acceptance Criteria
- [ ] AC-2: Journey
  - Given a registered partner
  - When a client changes records across each resource
  - Then the site shows the five subscribed webhooks and no category event

## Dependencies
- REQ-001.
