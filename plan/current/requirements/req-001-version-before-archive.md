---
title: "Requirement: REQ-001 - Version before archive"
summary: "Ship sets the product version before it archives plan/current/."
status: "active"
version: "0.3.0"
---
# Requirement: REQ-001 - Version before archive

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000011-ship-step-order
**Source:** US-001 (backlog 0000004)
**Priority:** must-have

## User Story

As the agent, I set the version before the archive, so that ship needs no workaround.

## Functional Requirements
- `ravintio-ship` Step 4 is the version bump, Step 5 the archive, and Step 6 the build assessment.
- Steps 7 to 10 keep their numbers.
- Ship has no fast batch. Its steps run in order at both speeds.
- `pipeline-reference.md` lists the same order.

## Acceptance Criteria
- [ ] AC-1: Version first
  - Given `skills/ravintio-ship/SKILL.md`
  - When a reader finds the step headings
  - Then `Step 4: Version bump` comes before `Step 5: Archive`
- [ ] AC-2: No fast batch
  - Given `skills/ravintio-ship/SKILL.md`
  - When a reader searches it for the version unit rule
  - Then the rule `oa-ship-version-unit` is absent
- [ ] AC-3: Reference order
  - Given `pipeline-reference.md`
  - When a reader opens the Ship Phase section
  - Then the version step comes before the archive step

## Dependencies
- None.
