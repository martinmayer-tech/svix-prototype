---
title: "Risk Register - ravintio-north-star"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.7.0"
---
# Risk Register - ravintio-north-star

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000020-run-metrics
**Version:** 0.7.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | The rewrite breaks the build-log check | low | medium | A test runs the check on the closed log. | open |
| R-002 | technical | A unit name in a marker holds a bracket | low | low | The unit pattern takes word characters and hyphens only. Any other form falls back to the REQ rule. | open |
