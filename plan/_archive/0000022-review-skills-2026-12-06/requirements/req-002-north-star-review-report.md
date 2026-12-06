---
title: "Requirement: REQ-002 - North star review report"
summary: "A template for the downloadable north star report, written and offered at loop end."
status: "active"
version: "0.9.0"
---
# Requirement: REQ-002 - North star review report

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000022-review-skills
**Source:** US-002 (backlog 0000019)
**Priority:** must-have

## User Story

As the human, I get a downloadable north star report at loop end, so that I can share the result.

## Functional Requirements
- `templates/north-star-review-report.template.md` holds the result table, flow, changes, live evidence, decisions, departures, unverified criteria, stops, open backlog, and next step.
- North-star Step 6 writes the report from it and offers the file to the human.
- Each number comes from the roadmap, archives, ADRs, build logs, or backlog.

## Acceptance Criteria
- [ ] AC-3: Template
  - Given `templates/north-star-review-report.template.md`
  - When a reader opens it
  - Then it holds each section above
- [ ] AC-4: Step 6
  - Given north-star Step 6
  - When a reader opens it
  - Then it writes the downloadable report from the template and offers it

## Dependencies
- None.
