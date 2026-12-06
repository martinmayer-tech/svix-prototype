---
title: "Requirement: REQ-002 - PR create form"
summary: "Ship writes the PR body with the Write tool, and the guard message names the create form."
status: "active"
version: "0.6.0"
---
# Requirement: REQ-002 - PR create form

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000014-pack-housekeeping
**Source:** US-002 (backlog 0000009)
**Priority:** must-have

## User Story

As the agent, I raise a PR with no guard block, so that ship needs no retry.

## Functional Requirements
- Ship Step 9 writes the PR body, or a JSON request file, with the Write tool.
- The create call runs as a command on its own: `gh api repos/{owner}/{repo}/pulls --input {file}`.
- The `merge-guard` block message names that create form.
- The guard keeps its match rules.

## Acceptance Criteria
- [ ] AC-3: Ship rule
  - Given ship Step 9
  - When a reader opens the create rule
  - Then it names the Write tool and a create call on its own
- [ ] AC-4: Guard message
  - Given a blocked command
  - When `merge-guard` prints its message
  - Then the message names `--input` for a PR create call

## Dependencies
- None.
