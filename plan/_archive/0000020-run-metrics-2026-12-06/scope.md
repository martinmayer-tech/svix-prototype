---
title: "Scope - ravintio-north-star"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.7.0"
---
# Scope - ravintio-north-star

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000020-run-metrics
**Version:** 0.7.0

## In Scope

- A new `scripts/build-log-close.mjs` and its call in north-star Step 5 (REQ-001).
- The unit form of the `Rework:` line in `workflow-metrics.mjs` and three docs (REQ-002).
- Tests, living docs, the local `.claude/` copy, and the version bump to 0.7.0.

## Out of Scope

- Backlog 0000017, 0000018, and 0000019. Rows 7 and 8 hold them.
- Changes to `build-log-check.mjs` rules.

## Deferred

Nothing deferred.
