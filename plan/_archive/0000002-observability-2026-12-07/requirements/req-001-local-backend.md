---
title: "Requirement: REQ-001 - Local OpenObserve backend"
summary: "A Compose file runs OpenObserve with a random login that stays out of git."
status: "active"
version: "0.3.0"
---
# Requirement: REQ-001 - Local OpenObserve backend

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000002-observability
**Source:** US-001 (roadmap row 2)
**Priority:** must-have

## User Story

As an operator, I start the backend with one command. No password lands in git.

## Functional Requirements
- `deploy/compose.yaml` runs OpenObserve on `127.0.0.1:5080` with a named volume.
- `scripts/stack-env.mjs` writes `.env.local` with mode 600 if it is missing, and never prints the password.
- `.gitignore` lists `.env.local`.
- `npm run stack:up` and `npm run stack:down` start and stop the stack.

## Acceptance Criteria
- [ ] AC-1: Backend
  - Given no `.env.local`
  - When the operator runs `stack-env.mjs` twice
  - Then one file exists with mode 600 and a strong password, the output holds no password, and git ignores the file

## Dependencies
- None.
