---
title: "Risk Register - ravintio-north-star"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.16.0"
---
# Risk Register - ravintio-north-star

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000040-archive-log-check
**Version:** 0.16.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | operational | The skip hides a real early `Complete` on a merged log | low | low | Ship runs the check with every check on, before the squash | open |
| R-002 | operational | The archive test fails in a shallow CI clone | low | medium | The history checks skip on merged logs, and check 6 compares with later commits only | open |
