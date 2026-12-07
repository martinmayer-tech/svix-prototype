---
title: "Risk Register - svix-lab"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.12.0"
---
# Risk Register - svix-lab

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000011-svix-delivery
**Version:** 0.12.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | operational | Retry timing jitters | medium | low | Windows of 3 to 10 s and 4 to 6 min | open |
| R-002 | operational | The timeout test slows CI | high | low | One 30 s test only | open |
| R-003 | operational | Retries outlive a test | medium | low | Deleting the app stops them | open |
