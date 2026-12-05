---
title: "Requirement: REQ-001 - Context hygiene wording"
summary: "The context hygiene rules name actions the agent can take and never ask the human to clear context."
status: "active"
version: "0.2.0"
---
# Requirement: REQ-001 - Context hygiene wording

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000003-context-clear-wording
**Source:** US-001
**Priority:** must-have

## User Story

As the agent, I follow context rules I can act on, so that no run asks the human to clear context.

## Functional Requirements
- `orc-context-bookends` states that only the human or the host can clear or compact context.
- At discovery start and after ship, the agent commits every artifact and continues.
- The agent never asks the human to clear context and never waits for a clear.
- `phase-context-clear` tells the agent to commit every artifact at a phase end with a large context.
- The P0 start step and the Pack Index row name the procedure "context hygiene", not a clear.

## Acceptance Criteria
- [ ] AC-1: No clear command
  - Given the orchestrator skill and its references
  - When a reader searches them for an instruction to issue `/clear` or to compact
  - Then the search finds no match
- [ ] AC-2: No question to the human
  - Given `orchestrator-context-hygiene.md`
  - When a reader opens rule `orc-context-bookends`
  - Then it states that the agent never asks the human to clear context
- [ ] AC-3: Pack test
  - Given the pack suite
  - When it runs on the old wording
  - Then the new test fails
  - And it passes on the new wording

## Dependencies
- None.
