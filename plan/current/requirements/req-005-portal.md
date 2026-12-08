---
title: "Requirement: REQ-005 - Portal access"
summary: "Experiments prove portal tokens, their scope, and logout."
status: "active"
version: "0.14.0"
---
# Requirement: REQ-005 - Portal access

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000013-svix-endpoints
**Source:** US-001 (roadmap row 13)
**Priority:** must-have

## User Story

As the agent, I explain what a partner can do with a portal token.

## Functional Requirements
- E-060: portal access answers a token and the URL `https://docs.svix.com/app-portal/oss`. The token names the app as `sub` and lasts 672 h.
- E-061: the token reads its own app and creates endpoints. It gets 403 on the app list and 404 on another app.
- E-062: `/auth/logout` answers 501, and the token keeps working.

## Acceptance Criteria
- [ ] AC-5: Portal
  - Given a portal token
  - When the experiment calls the API with it
  - Then each answer matches its scope

## Dependencies
- None.
