---
title: "Requirement: REQ-003 - Auth tokens"
summary: "Experiments prove how the server checks tokens and keeps orgs apart."
status: "active"
version: "0.10.0"
---
# Requirement: REQ-003 - Auth tokens

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000009-svix-lab
**Source:** US-001, US-002 (roadmap row 9)
**Priority:** must-have

## User Story

As the agent, I explain how Svix auth works on a self-hosted server.

## Functional Requirements
- E-003: no token or a bad token gets 401 `authentication_failed`.
- E-004: `sub` names the org. Another org sees none of this org's apps.
- E-005: a `sub` that is not an org id gets 400 `bad_token`. No `sub` gets 401.
- E-006: `alg: none` and a wrong secret get 401.
- E-007: the server allows 900 s of leeway on `exp`, `nbf`, and `iat`.
- E-008: the server ignores `iss`, and a token with no `exp` works.
- E-009: `svix-server jwt generate` makes a token for the default org, valid for 3650 days.

## Acceptance Criteria
- [ ] AC-3: Auth
  - Given lab tokens with chosen claims
  - When the experiments call the API with each token
  - Then each status and code matches the rules above

## Dependencies
- REQ-001.
