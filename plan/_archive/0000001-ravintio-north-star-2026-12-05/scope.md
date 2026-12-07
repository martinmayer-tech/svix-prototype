---
title: "Scope - ravintio-north-star"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.1.0"
---
# Scope - ravintio-north-star

**Skill:** [plan](../../ravintio-zero/skills/ravintio-plan/SKILL.md)
**Feature:** 0000001-ravintio-north-star
**Version:** 0.1.0

## In Scope

- The move of the pack folder from `ravintio-zero/` to `ravintio-north-star/`, with every live path reference (REQ-008).
- `templates/north-star.template.md`, `templates/roadmap.template.md`, and `templates/north-star-report.template.md` (REQ-001, REQ-002, REQ-006).
- A `ravintio-north-star` skill that owns the outer loop (REQ-006).
- Removal of every human gate, the run-mode question, `plan/.run-mode`, and the Scope Lock confirmation (REQ-003).
- An agent confirmation line that `check-design` and `gate-write` accept (REQ-003).
- A `Decided by` field in the ADR template and a consistency check for it (REQ-004).
- An exact allowlist in `merge-guard` for two squash-merge shapes (REQ-005).
- Session branch heads in `check-pr-into-main` (REQ-005).
- A resume-detect finding for the north star and roadmap (REQ-001, REQ-006).
- The north-star conflict stop and the Hard Limits 3 and 4 change (REQ-007).
- A `node:test` suite under `ravintio-north-star/tests/` (REQ-009).
- The setup prose fix and the product template comment fix (REQ-010).

## Out of Scope

- Parallel feature runs or a background driver.
- The Svix prototype itself.
- A live interrupt that redirects the agent mid-feature. The roadmap re-read at each feature pick covers redirects.
- Changes to the upstream RAVINTIO Zero or RAVINTIO Framework repos.

## Deferred

- A setup flag that writes `plan/north-star.md`. It blocks nothing, because the template covers the need.
