---
title: "Requirement: REQ-001 - Park through the REST API"
summary: "park.mjs lists and creates the chore PR with gh api, and tests drive it against a local bare remote."
status: "active"
version: "0.15.0"
---
# Requirement: REQ-001 - Park through the REST API

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000036-park-rest-api
**Source:** US-001 (backlog 0000033)
**Priority:** must-have

## User Story

As the agent, I park a feature on a host that refuses `gh pr`. The chore PR still opens.

## Functional Requirements
- `park` and `finish-pr` require `--repo owner/repo`, checked before any git call.
- The list call reads `repos/{repo}/pulls?head={owner}:{chore}&state=all`. A non-empty array skips the chore branch.
- The create call posts to `repos/{repo}/pulls` with the title, head, base, and body, and prints `html_url`.
- No `gh pr` call remains in the script.
- `RAVINTIO_GH` names another gh program for tests.

## Acceptance Criteria
- [ ] AC-1: REST calls
  - Given a feature branch, an entry, and no chore PR
  - When `finish-pr` runs with `--repo`
  - Then it pushes the chore branch with the entry, creates the PR through `gh api`, and ends on main
- [ ] AC-2: Skips and failures
  - Given a found PR, a failed create, or a missing `--repo`
  - When `finish-pr` runs
  - Then it skips the chore branch, or exits 1 on the feature branch, or exits 1 before any git change

## Dependencies
- None.
