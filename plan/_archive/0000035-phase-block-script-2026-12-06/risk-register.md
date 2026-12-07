---
title: "Risk Register - ravintio-north-star"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.14.0"
---
# Risk Register - ravintio-north-star

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000035-phase-block-script
**Version:** 0.14.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | operational | The script writes a log the check rejects | low | medium | A test runs a full script-written log through `build-log-check.mjs` | open |
| R-002 | security | A value with a line break adds a forged log line | low | low | The script refuses any value with a line break | open |
| R-003 | operational | A template change breaks the block shape | low | low | A test compares the script block rows with the template | open |
