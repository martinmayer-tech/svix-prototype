---
title: "Risk Register - svix-lab"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.11.0"
---
# Risk Register - svix-lab

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000010-svix-signatures
**Version:** 0.11.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | operational | A delivery arrives late | low | low | `waitFor` polls for 15 s | open |
| R-002 | security | A secret leaks into a failure message | low | medium | Assertions compare booleans | open |
| R-003 | operational | The CLI hangs | low | low | A 30 s limit on `svixCli` | open |
