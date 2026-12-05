---
title: "Requirement: REQ-010 - Housekeeping"
summary: "Two fixes from discovery: setup prose and the product template comment."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-010 - Housekeeping

**Skill:** [plan](../../../ravintio-zero/skills/ravintio-plan/SKILL.md)
**Feature:** 0000001-ravintio-north-star
**Source:** US-010
**Priority:** could-have

## User Story

As a maintainer, I get setup output that passes the prose check, and a correct product template.

## Functional Requirements
- `setup.sh` and `setup.ps1` write `plan/feature-structure.md` with no semicolons and no passive phrases.
- The `product.template.yml` comment says that a missing `baselineCommand` makes the baseline step report no suite.

## Acceptance Criteria
- [ ] AC-1: Setup prose clean
  - Given a fresh setup run in a temp repo
  - When the prose check reads the generated `plan/feature-structure.md`
  - Then it reports no finding
- [ ] AC-2: Template comment
  - Given `templates/product.template.yml`
  - When a reader opens the `baselineCommand` comment
  - Then it describes the no-suite result

## Dependencies
- REQ-008.
