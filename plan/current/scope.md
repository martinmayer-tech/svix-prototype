---
title: "Scope - ravintio-north-star"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.12.0"
---
# Scope - ravintio-north-star

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000031-host-command-docs
**Version:** 0.12.0

## In Scope

- Ship rules `rm-ship-option1-commands` and `shp-pr-attribution-check` (REQ-001).
- The `merge-guard` block message and rule `ob-hook-merge-guard` (REQ-002).
- Tests, the local `.claude/` copy, and the version bump to 0.12.0.

## Out of Scope

- The `merge-guard` tripwire. It stays fail-closed (ADR-0007).

## Deferred

- 0000033: `park.mjs` calls `gh pr`, which the host refuses.
