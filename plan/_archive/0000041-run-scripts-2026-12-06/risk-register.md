---
title: "Risk Register - ravintio-north-star"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.17.0"
---
# Risk Register - ravintio-north-star

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000041-run-scripts
**Version:** 0.17.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | operational | The archive deletes `plan/current/` after a partial copy | low | high | The script compares the copied file list with the source before it deletes | open |
| R-002 | security | A symlink sends a write outside the repo | low | medium | The scripts refuse a symlink in the paths they write | open |
| R-003 | operational | A roadmap edit breaks the row match | low | low | The script refuses, and the agent sets the row by hand | open |
