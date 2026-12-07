---
title: "Requirement: REQ-005 - Resend, recover, and status"
summary: "Experiments prove resend, recover, per-endpoint status, and stats."
status: "active"
version: "0.12.0"
---
# Requirement: REQ-005 - Resend, recover, and status

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000011-svix-delivery
**Source:** US-001 (roadmap row 11)
**Priority:** must-have

## User Story

As the agent, I explain how to redeliver after an outage.

## Functional Requirements
- E-036: `resend` answers 202 and adds an attempt with `triggerType` 1.
- E-037: `recover` with `since` answers 202 with an `endpoint.recover` task, and resends each failed message.
- E-038: `/msg/{id}/endpoint` lists each endpoint's status and `nextAttempt`. Stats count each status.
- E-039: a message holds `id`, `eventId`, `eventType`, `payload`, `channels`, and `timestamp`.

## Acceptance Criteria
- [ ] AC-5: Recovery
  - Given failed deliveries
  - When the experiment resends and recovers
  - Then new manual attempts succeed

## Dependencies
- REQ-002.
