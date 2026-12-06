---
title: "Risk Register - ravintio-north-star"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.8.0"
---
# Risk Register - ravintio-north-star

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000021-lease-push-test
**Version:** 0.8.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | security | A force push hits the wrong branch | low | medium | The branch is an argument. The lease push runs only when that branch exists. | open |
| R-002 | operational | A dirty tree loses work at the reset | low | high | The script refuses a dirty tree with exit 2. | open |
