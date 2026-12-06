---
title: "Scope - ravintio-north-star"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.5.0"
---
# Scope - ravintio-north-star

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000013-check-automation
**Version:** 0.5.0

## In Scope

- TAP parsing in `scripts/baseline-failures.mjs`, with a new test file (REQ-001).
- The text of P0 start step 3 and `p3-baseline-check` (REQ-001).
- The P2 docs ship check in `ravintio-implement` (REQ-002).
- The local `.claude/` copies, living docs, and the version bump to 0.5.0.

## Out of Scope

- Backlog 0000008, 0000009, and 0000010. Roadmap row 5 holds them.
- Test runners other than node:test and the pack runner.

## Deferred

Nothing deferred.
