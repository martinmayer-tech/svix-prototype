---
title: "Requirement: REQ-002 - Endpoint management"
summary: "A partner lists, adds, views, and deletes endpoints with event types and an auth option."
status: "active"
version: "0.6.0"
---
# Requirement: REQ-002 - Endpoint management

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000005-partner-portal
**Source:** US-001 (roadmap row 5)
**Priority:** must-have

## User Story

As a partner, I register an endpoint, pick its events, and set how my API checks each call.

## Functional Requirements
- `POST /endpoints` takes a URL, description, event types, auth option, and credential.
- It calls `endpoint.create` with `metadata.authMode`, then `endpoint.setHeaders` with the auth header.
- A bad URL, no event type, or a missing credential shows the form again with 400 and an error.
- `GET /endpoints/:id` shows the signing secret and the last 20 attempts. `POST /endpoints/:id/delete` removes the endpoint.
- Every Svix call uses the session partner's app uid. Another partner's endpoint id returns 404.

## Acceptance Criteria
- [ ] AC-2: Endpoints
  - Given a signed-in partner and a fake Svix
  - When the partner adds an endpoint with each auth option
  - Then Svix holds the URL, event types, metadata, and the right header, and the list and detail pages show them

## Dependencies
- REQ-001.
