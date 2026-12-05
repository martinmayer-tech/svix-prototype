---
title: "Requirement: REQ-002 - Post-merge records"
summary: "The CI marker and the changelog PR link land in the post-merge commit, and the report marks a missing CI marker."
status: "active"
version: "0.3.0"
---
# Requirement: REQ-002 - Post-merge records

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000011-ship-step-order
**Source:** US-002 (backlog 0000006)
**Priority:** must-have

## User Story

As the agent, I write post-PR records after the merge, so that CI runs once per PR.

## Functional Requirements
- Ship writes no commit between the PR create call and the merge, apart from CI fixes.
- The changelog `PR:` field reads `pending` at ship. The north-star skill's post-merge commit sets the link.
- The same commit appends the `CI duration:` marker. The agent reads the run times with the REST runs call.
- No pack file names `gh run view`.
- `workflow-metrics.mjs` prints `not measured` in the CI row when no marker exists.

## Acceptance Criteria
- [ ] AC-1: No refused command
  - Given the pack skills
  - When a reader searches them for `gh run view` and "before Step 5"
  - Then the search finds no match in the CI marker rule
- [ ] AC-2: Post-merge commit
  - Given `skills/ravintio-north-star/SKILL.md` Step 5
  - When a reader opens the post-merge commit item
  - Then it adds the `CI duration:` marker and the changelog PR link
- [ ] AC-3: Report row
  - Given an archive folder whose build log holds no `CI duration:` line
  - When `workflow-metrics.mjs` runs on it
  - Then the CI row reads `not measured`

## Dependencies
- REQ-001 for the step numbers.
