---
title: "Requirement: REQ-001 - BFF feed and summary"
summary: "The BFF lists the partner's received webhooks in a site-ready shape, with a summary."
status: "active"
version: "0.7.0"
---
# Requirement: REQ-001 - BFF feed and summary

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000006-partner-bff-site
**Source:** US-001 (roadmap row 6)
**Priority:** must-have

## User Story

As a partner, I see each webhook I received and when it happened.

## Functional Requirements
- `GET /api/feed` returns the receiver's webhooks, newest first, with `svixId`, `eventType`, `eventId`, `occurredAt`, `receivedAt`, and a product summary.
- `GET /api/summary` returns counts by event type and the last received time.
- `GET /api/partner` returns the partner id and name.
- The receiver fails or takes over 2 s, so the BFF answers 502 with a problem body and counts `bff.upstream.errors`.

## Acceptance Criteria
- [ ] AC-1: Feed
  - Given a BFF with a fake receiver
  - When the receiver holds created, updated, and deleted webhooks
  - Then the feed lists each one newest first with its summary, and a stopped receiver gives 502

## Dependencies
- None.
