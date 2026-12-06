---
title: "Risk Register - ravintio-north-star"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.11.0"
---
# Risk Register - ravintio-north-star

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000030-post-squash-script
**Version:** 0.11.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | operational | A partial write leaves the records half done | low | medium | The script reads every input and checks every file before the first write | open |
| R-002 | security | An argument reaches a shell | low | high | The scripts pass arguments as an array and check each one by pattern | open |
| R-003 | operational | A command that runs the script trips `merge-guard` | low | low | The script names no guarded word on its command line | open |
