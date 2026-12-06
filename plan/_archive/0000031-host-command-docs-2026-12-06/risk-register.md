---
title: "Risk Register - ravintio-north-star"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.12.0"
---
# Risk Register - ravintio-north-star

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000031-host-command-docs
**Version:** 0.12.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | security | A message edit changes what `merge-guard` blocks | low | high | The edit touches the message string only. `tests/merge-guard.test.mjs` runs the full lists | open |
| R-002 | operational | A host that allows `gh pr` loses its form | low | low | Ship keeps `gh pr create` as the second form | open |
