---
title: "Requirement: REQ-003 - Event relay"
summary: "`event-relay` registers the event types in Svix and sends each valid event to each partner application once."
status: "active"
version: "0.4.0"
---
# Requirement: REQ-003 - Event relay

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000003-kafka-to-svix
**Source:** US-001 (roadmap row 3)
**Priority:** must-have

## User Story

As a partner, I get each event once, even when Kafka delivers it twice.

## Functional Requirements
- At start, the relay creates or updates each event type with its schema.
- For each record, the relay checks the payload with Ajv. It sends a valid event to each Svix application, with `eventId` set to the event id.
- A 409 from Svix counts as sent.
- An invalid event goes to the log and the `relay.events.rejected` counter, and the relay moves on.

## Acceptance Criteria
- [ ] AC-3: Relay
  - Given a fake Svix server with two applications
  - When the relay handles a valid record twice and an invalid one
  - Then Svix gets one message per application, and the invalid one counts as rejected

## Dependencies
- REQ-002.
