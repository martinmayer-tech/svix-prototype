---
title: "Requirement: REQ-004 - Applications"
summary: "Experiments prove the application rules, idempotency, paging, and error shapes."
status: "active"
version: "0.10.0"
---
# Requirement: REQ-004 - Applications

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000009-svix-lab
**Source:** US-001, US-002 (roadmap row 9)
**Priority:** must-have

## User Story

As the agent, I explain each application rule with proof.

## Functional Requirements
- E-010: ids start `app_`, and the uid is optional.
- E-011: a duplicate uid gets 409. `get_if_exists=true` returns the existing app with 200, unchanged.
- E-012: a uid matches `[a-zA-Z0-9-_.]`, has at most 256 characters, and must not start `app_`.
- E-013: get and delete work by id or uid. Delete answers 204, then get answers 404.
- E-014: `PATCH` changes the named fields. `PUT` replaces the app, and creates a missing one with 201.
- E-015: metadata values must be strings. `rateLimit` mirrors `throttleRate`.
- E-016: a repeated `idempotency-key` returns the first response.
- E-017: lists cap `limit` at 250, sort oldest first by default, and page with `iterator` and `prevIterator`.
- E-018: 401, 404, and 409 answer `{code, detail}`. 422 answers a `detail` list of `loc`, `msg`, and `type`.

## Acceptance Criteria
- [ ] AC-4: Applications
  - Given the live stack
  - When the experiments make each call
  - Then each answer matches the rules above

## Dependencies
- REQ-001.
