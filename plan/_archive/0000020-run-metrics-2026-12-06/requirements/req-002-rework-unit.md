---
title: "Requirement: REQ-002 - Rework unit"
summary: "A Rework line may name its unit, and the metrics map it to that unit's class and tier."
status: "active"
version: "0.7.0"
---
# Requirement: REQ-002 - Rework unit

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000020-run-metrics
**Source:** US-002 (backlog 0000016)
**Priority:** must-have

## User Story

As the human, I see each rework under its unit's class, so that the dispatch table shows which class needs rework.

## Functional Requirements
- The marker form is `Rework: REQ-{nnn} ({unit}): {reason} ({timestamp})`. The unit is optional.
- `workflow-metrics.mjs` maps a named unit to the class and tier of its last classified `Done:` line.
- A marker with no unit keeps the REQ-id rule.
- The rework count per requirement keeps its key, the REQ id.
- `ravintio-implement`, `ravintio-validate-and-accept`, and the governance standard name the unit form.

## Acceptance Criteria
- [ ] AC-3: Unit form
  - Given a build log with `Done: U2-metrics (code, inline, none, ...)` and `Rework: REQ-002 (U2-metrics): ...`
  - When the metrics run
  - Then the dispatch row `code | inline` shows 1 rework
- [ ] AC-4: REQ form
  - Given a `Rework: REQ-002: ...` line with no unit
  - When the metrics run
  - Then the REQ-id rule applies as before

## Dependencies
- None.
