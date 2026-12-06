---
title: "Requirement: REQ-001 - TAP baseline"
summary: "baseline-failures.mjs reads node:test TAP output for record and check."
status: "active"
version: "0.5.0"
---
# Requirement: REQ-001 - TAP baseline

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000013-check-automation
**Source:** US-001 (backlog 0000005)
**Priority:** must-have

## User Story

As the agent, I record and check the node:test baseline with the script, so that no run writes it by hand.

## Functional Requirements
- A `# tests {n}` line marks finished TAP output. `record` accepts it in place of the `Feature suites:` line.
- Each top-level `not ok {n} - {name}` line names one failure. Indented lines belong to subtests and don't count.
- A `# TODO` directive marks an expected failure, so it doesn't count. Other directives drop from the name.
- The pack runner format keeps its rules.
- P0 start step 3 and `p3-baseline-check` name both formats and keep the manual step for other runners.

## Acceptance Criteria
- [ ] AC-1: Record on TAP
  - Given TAP output with a `# tests` line
  - When `record` runs
  - Then the file lists each failed top-level test, or `None.`
  - But TAP output with no `# tests` line exits 2 and writes no file
- [ ] AC-2: Check on TAP
  - Given a baseline file and TAP output
  - When `check` runs
  - Then it prints `inherited:` or `new:` per failed test and exits 1 on any `new:`

## Dependencies
- None.
