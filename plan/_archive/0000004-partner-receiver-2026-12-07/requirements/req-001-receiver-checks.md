---
title: "Requirement: REQ-001 - Receiver checks"
summary: "`partner-receiver` accepts a webhook only with the right auth option, a valid Svix signature, and the event type's payload shape."
status: "active"
version: "0.5.0"
---
# Requirement: REQ-001 - Receiver checks

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000004-partner-receiver
**Source:** US-001 (roadmap row 4)
**Priority:** must-have

## User Story

As a partner, my API refuses any webhook that is not from Svix, not mine, or not in the documented shape.

## Functional Requirements
- `POST /webhooks/svix` checks the auth option first: `none`, `bearer`, `api-key` with header `X-Api-Key`, or `basic`.
- It then checks the signature with `Webhook.verify` on the raw body.
- It then checks the payload against the schema of its `type`.
- Wrong auth or signature returns 401. A bad shape returns 422. Each refusal counts in `webhooks.refused` by reason.

## Acceptance Criteria
- [ ] AC-1: Checks
  - Given a receiver with a bearer token
  - When a test posts webhooks with wrong auth, a bad signature, and a bad shape
  - Then they get 401, 401, and 422, and the store stays empty

## Dependencies
- None.
