---
title: "Risk Register - ravintio-north-star"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.15.0"
---
# Risk Register - ravintio-north-star

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000036-park-rest-api
**Version:** 0.15.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | operational | A park test changes git state outside its temp repo | low | high | Each test runs in its own temp repo with a local bare remote | open |
| R-002 | security | A crafted `--repo` reaches another path | low | medium | `--repo` must match `owner/repo` in a fixed character set | open |
| R-003 | operational | The `head` filter form is wrong, so park tries a second PR | low | low | GitHub refuses a second PR for one head, and the script exits 1 with the error | open |
