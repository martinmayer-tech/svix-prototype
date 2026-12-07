---
title: "Requirement: REQ-001 - Portal sign-in and CSRF"
summary: "Only a signed-in partner reaches the portal pages, and each POST needs the session's CSRF token."
status: "active"
version: "0.6.0"
---
# Requirement: REQ-001 - Portal sign-in and CSRF

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000005-partner-portal
**Source:** US-001 (roadmap row 5)
**Priority:** must-have

## User Story

As a partner, only I can manage my endpoints.

## Functional Requirements
- `POST /login` checks the partner id and password, and sets a signed `HttpOnly`, `SameSite=Strict` cookie for 8 hours.
- A page without a valid session redirects to `/login`.
- Each form holds a CSRF token. A POST with a missing or wrong token gets 403.
- `stack-env.mjs` adds `PORTAL_PARTNERS`, a password per partner, and `PORTAL_SESSION_SECRET`.
- Each page sends a Content Security Policy with no script source.

## Acceptance Criteria
- [ ] AC-1: Access
  - Given the portal running
  - When a test signs in with a wrong and a right password, then posts without a token
  - Then the wrong password stays on `/login`, the right one reaches `/endpoints`, and the tokenless POST gets 403

## Dependencies
- None.
