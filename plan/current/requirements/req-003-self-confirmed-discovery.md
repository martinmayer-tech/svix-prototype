---
title: "Requirement: REQ-003 - Self-confirmed discovery"
summary: "The agent confirms its own design and runs P1 to P3 without a gate."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-003 - Self-confirmed discovery

**Skill:** [plan](../../../ravintio-zero/skills/ravintio-plan/SKILL.md)
**Feature:** 0000001-ravintio-north-star
**Source:** US-003
**Priority:** must-have

## User Story

As the agent, I write each brief and confirm each design against the north star, so that no feature waits.

## Functional Requirements
- The orchestrator drafts the brief from the roadmap row and the north star.
- Coaching turns into a self-check. The agent answers each gap from the north star, prior ADRs, and good practice.
- The design confirmation line reads `Agent confirmed against plan/north-star.md // Date and Time confirmed: {time}`.
- `check-design.mjs` and `gate-write.mjs` accept this line.
- The plan, implement, and validate skills hold no human gate and no run-mode branch.
- `plan/.run-mode` and the run-mode question go away.

## Acceptance Criteria
- [ ] AC-1: Agent confirmation accepted
  - Given a design with the agent confirmation line
  - When the design check runs
  - Then it passes
- [ ] AC-2: Unconfirmed design blocked
  - Given a design with no confirmation line
  - When the agent writes outside `plan/` and `docs/`
  - Then `gate-write` blocks the write
- [ ] AC-3: No run mode
  - Given the pack folder
  - When a reader searches it for `.run-mode` and `gated`
  - Then no live instruction reads or writes a run mode

## Dependencies
- REQ-001.
