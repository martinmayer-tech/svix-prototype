---
title: "Requirement: REQ-008 - Rename"
summary: "The pack folder and every path reference move to the new name."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-008 - Rename

**Skill:** [plan](../../../ravintio-zero/skills/ravintio-plan/SKILL.md)
**Feature:** 0000001-ravintio-north-star
**Source:** US-008
**Priority:** must-have

## User Story

As the human, I find the pack under its new name, `ravintio-north-star/`, so that it can ship as its own product.

## Functional Requirements
- The pack folder is `ravintio-north-star/`.
- Every live path reference in the pack, `.github/`, `plan/`, and `docs/` names the new folder.
- Historical text may name RAVINTIO Zero as the lineage. It never names `ravintio-zero/` as a live path.
- The pack README names the product and states its lineage.
- `component.yml` takes the id `ravintio-north-star` and version `0.1.0`.

## Acceptance Criteria
- [ ] AC-1: No live old path
  - Given the repo after the rename
  - When a scan searches tracked files outside `plan/_archive/` for `ravintio-zero/`
  - Then it finds only lineage text
- [ ] AC-2: Setup works
  - Given the renamed pack
  - When setup runs with `--doctor`
  - Then it reports no problems

## Dependencies
- None.
