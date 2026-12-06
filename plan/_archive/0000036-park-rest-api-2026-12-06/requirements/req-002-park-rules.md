---
title: "Requirement: REQ-002 - Park rules name the REST form"
summary: "Rule resume-park and the Park Command name the REST list call and the --repo argument."
status: "active"
version: "0.15.0"
---
# Requirement: REQ-002 - Park rules name the REST form

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000036-park-rest-api
**Source:** US-001 (backlog 0000033)
**Priority:** must-have

## User Story

As the agent, I read a park rule that works on this host. I then never run a refused command.

## Functional Requirements
- Rule `resume-park` lists the chore PR with `gh api repos/{owner}/{repo}/pulls?head=...`.
- The Park Command passes `--repo {owner}/{repo}` and names the REST create call.

## Acceptance Criteria
- [ ] AC-3: Rules
  - Given the orchestrator references
  - When a test reads rule `resume-park` and the Park Command
  - Then both name the REST form and `--repo`, and neither names `gh pr`

## Dependencies
- REQ-001.
