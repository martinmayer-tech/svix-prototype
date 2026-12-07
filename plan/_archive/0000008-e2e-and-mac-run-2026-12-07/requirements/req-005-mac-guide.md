---
title: "Requirement: REQ-005 - Mac run guide"
summary: "`docs/mac-run-guide.md` lists each check the cloud run could not make."
status: "active"
version: "0.9.0"
---
# Requirement: REQ-005 - Mac run guide

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000008-e2e-and-mac-run
**Source:** US-001, US-002 (roadmap row 8)
**Priority:** must-have

## User Story

As the human, I know which checks to run on the Mac, and what each must show.

## Functional Requirements
- The guide lists what the cloud run proved, with its evidence.
- Each Mac check has steps and an expected result.
- The checks cover Apple silicon, a headed run, WebKit, a Playwright MCP walk-through, the trace view, keyboard and screen reader, and a restart.
- The README links the guide.

## Acceptance Criteria
- [ ] AC-5: Guide
  - Given the repo
  - When the human opens the README
  - Then a link leads to the guide, and each check has steps and an expected result

## Dependencies
- REQ-004.
