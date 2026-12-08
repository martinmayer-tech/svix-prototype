---
title: "Risk Register - svix-lab"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.14.0"
---
# Risk Register - svix-lab

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000013-svix-endpoints
**Version:** 0.14.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | security | A portal token leaks into a log | low | medium | Assertions never print it | open |
| R-002 | operational | The throttle result changes under load | low | low | The experiment checks a short burst only | open |
