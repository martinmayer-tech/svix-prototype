---
title: "Requirement: REQ-007 - Risk stops"
summary: "The exception stops that remain, plus the new north-star conflict stop."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-007 - Risk stops

**Skill:** [plan](../../../ravintio-zero/skills/ravintio-plan/SKILL.md)
**Feature:** 0000001-ravintio-north-star
**Source:** US-007
**Priority:** must-have

## User Story

As the human, I get a stop only for real risks or a north-star conflict, so that I decide only what matters.

## Functional Requirements
- The exception-stops reference lists these stops:
  - a check still failing after 5 attempts
  - a destructive schema operation
  - a high or critical security finding
  - a failed push or merge
  - a possible credential
  - a north-star conflict
- A north-star conflict applies when a feature breaks a north-star limit.
- It also applies when the north star can't settle a choice that is hard to reverse.
- Hard Limits 3 and 4 let the agent decide additive schema changes. Destructive operations still stop.

## Acceptance Criteria
- [ ] AC-1: Conflict stop listed
  - Given the exception-stops reference
  - When a reader opens it
  - Then it lists the north-star conflict with its trigger and reply form
- [ ] AC-2: Hard Limits updated
  - Given the boot template
  - When a reader opens Hard Limits 3 and 4
  - Then the agent decides additive changes and stops for destructive ones

## Dependencies
- REQ-003.
