---
title: "Requirement: REQ-001 - Workflow review skill"
summary: "A skill reviews runs against the pack rules, files backlog entries, and writes a report from a template."
status: "active"
version: "0.9.0"
---
# Requirement: REQ-001 - Workflow review skill

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000022-review-skills
**Source:** US-001 (backlog 0000018)
**Priority:** must-have

## User Story

As the human, I ask for a workflow review and get the same checks each time, so that no gap slips past.

## Functional Requirements
- `skills/ravintio-workflow-review/SKILL.md` has `name` and `description` front matter.
- It names its sources: build logs, build reports, changelogs, ADRs, hook blocks, CI markers, and the backlog.
- It names its checks, and files one backlog entry per gap with `reserve-id.mjs`.
- It writes the report from `templates/workflow-review.template.md` and offers it as a download.

## Acceptance Criteria
- [ ] AC-1: Skill
  - Given `skills/ravintio-workflow-review/SKILL.md`
  - When a reader opens it
  - Then it has front matter, names its sources and checks, and files entries with `reserve-id.mjs`
- [ ] AC-2: Template
  - Given `templates/workflow-review.template.md`
  - When a reader opens it
  - Then it holds the sections the skill names

## Dependencies
- None.
