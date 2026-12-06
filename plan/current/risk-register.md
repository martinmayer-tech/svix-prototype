---
title: "Risk Register - ravintio-north-star"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.13.0"
---
# Risk Register - ravintio-north-star

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000032-log-fidelity
**Version:** 0.13.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | operational | The new check fails an old archived log | low | medium | The seconds row is optional. A test runs the check on a log with no seconds row | open |
| R-002 | operational | A fast unit sees a GREEN refusal | low | low | The refusal changes no file. The agent runs the check and marks again | open |
| R-003 | security | The test clock variable alters a real log time | low | low | The variable must match the ISO-8601 UTC form, and only tests set it | open |
