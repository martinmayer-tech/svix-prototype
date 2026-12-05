---
title: "Scope - ravintio-north-star"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.2.0"
---
# Scope - ravintio-north-star

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000003-context-clear-wording
**Version:** 0.2.0

## In Scope

- Rule `orc-context-bookends` in `orchestrator-context-hygiene.md` (REQ-001).
- Rule `phase-context-clear` in `orchestrator-phase-invocation.md` (REQ-001).
- Step 1 of `orchestrator-p0-start-actions.md` and the Pack Index row in the orchestrator `SKILL.md` (REQ-001).
- A test in `ravintio-north-star/tests/gates.test.mjs` (REQ-001).
- The local `.claude/skills/` copy, the living docs, and the version bump to 0.2.0.

## Out of Scope

- Backlog 0000002, the reset of a session branch that CI deleted.
- Hooks and every other pipeline behaviour.

## Deferred

Nothing deferred.
