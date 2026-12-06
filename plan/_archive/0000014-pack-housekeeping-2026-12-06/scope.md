---
title: "Scope - ravintio-north-star"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.6.0"
---
# Scope - ravintio-north-star

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000014-pack-housekeeping
**Version:** 0.6.0

## In Scope

- Rule `p0-gate-pack-paths`, the P2 copy step, and the P3 tree diff (REQ-001).
- Ship Step 9 and the guard block message (REQ-002).
- The pack and repo `.gitignore` files and both setup lists (REQ-003).
- Tests, living docs, and the version bump to 0.6.0.

## Out of Scope

- The upstream `src/` support in `em-dash-guard.mjs`, `prose-check.mjs`, and `version-files.mjs`.
- Any change to the guard match rules.

## Deferred

Nothing deferred.
