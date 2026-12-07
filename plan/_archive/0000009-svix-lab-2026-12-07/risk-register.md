---
title: "Risk Register - svix-lab"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.10.0"
---
# Risk Register - svix-lab

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000009-svix-lab
**Version:** 0.10.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | data | An experiment leaves apps behind | medium | low | `tempApp` deletes in `t.after`, with a `lab-` uid prefix | open |
| R-002 | security | A token leaks into a log | low | high | The harness never prints tokens. The CLI experiment keeps claims only | open |
| R-003 | operational | The leeway test flakes at the edge | low | low | Test at 840 s and 960 s | open |
