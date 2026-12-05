---
title: "Risk Register - ravintio-north-star"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.4.0"
---
# Risk Register - ravintio-north-star

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000012-deleted-branch-reset
**Version:** 0.4.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | operational | The cleanup job deletes a push made before it ends | low | medium | Wait for the close run, then check the remote again before the next PR. | open |
| R-002 | security | A force push hits the wrong branch | low | medium | The lease push names the session branch only, and only when it exists. | open |
