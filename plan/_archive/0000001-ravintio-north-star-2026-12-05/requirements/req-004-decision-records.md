---
title: "Requirement: REQ-004 - Decision records"
summary: "Every agent decision gets an ADR that names the agent as decider."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-004 - Decision records

**Skill:** [plan](../../../ravintio-zero/skills/ravintio-plan/SKILL.md)
**Feature:** 0000001-ravintio-north-star
**Source:** US-004
**Priority:** must-have

## User Story

As the human, I read an ADR for every choice the agent made, so that I can review and reverse choices later.

## Functional Requirements
- The ADR template gains a `Decided by` field with the value `agent` or `human`.
- The plan skill writes an ADR for each significant agent decision, with the options weighed.
- Small choices in one feature group into one ADR for that feature.
- The consistency check flags an ADR with no `Decided by` field.

## Acceptance Criteria
- [ ] AC-1: Template field
  - Given the ADR template
  - When a reader opens it
  - Then it holds a `Decided by` field
- [ ] AC-2: Missing field flagged
  - Given an ADR for the current feature with no `Decided by` line
  - When the consistency check runs
  - Then it reports the ADR and exits non-zero

## Dependencies
- REQ-003.
