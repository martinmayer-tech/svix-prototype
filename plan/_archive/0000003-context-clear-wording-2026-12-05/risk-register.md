---
title: "Risk Register - ravintio-north-star"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.2.0"
---
# Risk Register - ravintio-north-star

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000003-context-clear-wording
**Version:** 0.2.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | The `.claude/skills/` copy drifts from the pack | low | low | Copy the changed files after P2 and diff the trees in P3. | open |
| R-002 | operational | The host doesn't compact, so a long run fills its context | medium | medium | Every artifact is in git. The human can clear between features, and resume detection recovers. | accepted |
