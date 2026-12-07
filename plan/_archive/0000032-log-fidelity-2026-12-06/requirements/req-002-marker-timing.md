---
title: "Requirement: REQ-002 - Marker timing"
summary: "build-log-mark.mjs refuses a GREEN in the same second as its RED, and the implement skill states the rule."
status: "active"
version: "0.13.0"
---
# Requirement: REQ-002 - Marker timing

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000032-log-fidelity
**Source:** US-002 (backlog 0000028)
**Priority:** must-have

## User Story

As the human, I see a real check between RED and GREEN, so that the markers mean what they say.

## Functional Requirements
- `build-log-mark.mjs` exits 2, with no change, on a GREEN in the same second as the unit's latest RED.
- `RAVINTIO_MARK_CLOCK` sets the marker time for tests, in the ISO-8601 UTC form.
- The implement skill says to run the unit's check between RED and GREEN, and names the docs unit check.

## Acceptance Criteria
- [ ] AC-3: Refusal
  - Given a log with `RED: U1` at a given second
  - When `build-log-mark.mjs GREEN U1` runs in that second
  - Then it exits 2 and changes no file, and a later second passes
- [ ] AC-4: Rule
  - Given the implement skill
  - When a reader opens it
  - Then it states the timing rule and names the docs ship check as the docs unit check

## Dependencies
- None.
