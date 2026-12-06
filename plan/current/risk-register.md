---
title: "Risk Register - ravintio-north-star"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.9.0"
---
# Risk Register - ravintio-north-star

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000022-review-skills
**Version:** 0.9.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | operational | A report makes a number up | low | medium | Both templates say to source each number and write `not recorded` otherwise. | open |
| R-002 | security | A report names a colleague or holds a credential | low | medium | The skill says to name actors by role and to flag any credential. | open |
