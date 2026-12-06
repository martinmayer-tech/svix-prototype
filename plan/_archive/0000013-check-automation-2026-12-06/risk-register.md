---
title: "Risk Register - ravintio-north-star"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.5.0"
---
# Risk Register - ravintio-north-star

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000013-check-automation
**Version:** 0.5.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | The parser counts a subtest as a top-level failure | low | low | Only lines with no indent count. A test covers a nested sample. | open |
| R-002 | operational | Two failed tests in different files share a name | low | low | `check` treats the shared name as inherited. The build report lists it. | open |
