---
title: "Risk Register - ravintio-north-star"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.18.0"
---
# Risk Register - ravintio-north-star

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000042-park-dry-run
**Version:** 0.18.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | operational | A dry run path writes by mistake | low | medium | The test compares refs, branch, tree, and remote before and after | open |
| R-002 | operational | The printed calls drift from the live calls | low | low | Both paths build the calls from one helper | open |
