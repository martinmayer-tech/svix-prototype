---
title: "Requirement: REQ-009 - Pack tests"
summary: "A `node:test` suite for the scripts and hooks this run changes."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-009 - Pack tests

**Skill:** [plan](../../../ravintio-zero/skills/ravintio-plan/SKILL.md)
**Feature:** 0000001-ravintio-north-star
**Source:** US-009
**Priority:** should-have

## User Story

As a maintainer, I run a test suite for the pack's scripts and hooks, so that each pack change gets a check.

## Functional Requirements
- Tests live in `ravintio-north-star/tests/` and use `node:test` only.
- The suite covers `merge-guard`, `check-pr-into-main`, `check-design`, and the resume-detect north-star finding.
- `product.yml` sets `baselineCommand` to `node --test "ravintio-north-star/tests/*.test.mjs"`.
- The suite runs in under 60 s.

## Acceptance Criteria
- [ ] AC-1: Suite passes
  - Given the repo
  - When `node --test "ravintio-north-star/tests/*.test.mjs"` runs
  - Then it exits 0 within 60 s
- [ ] AC-2: Baseline wired
  - Given `product.yml`
  - When `baseline-command.mjs` runs
  - Then it prints the test command

## Dependencies
- REQ-001 to REQ-008.
