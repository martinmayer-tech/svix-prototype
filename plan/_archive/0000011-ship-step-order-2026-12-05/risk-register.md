---
title: "Risk Register - ravintio-north-star"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.3.0"
---
# Risk Register - ravintio-north-star

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000011-ship-step-order
**Version:** 0.3.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | A pack file still names the old ship step numbers | medium | low | A grep for ship step references in P3. | open |
| R-002 | operational | This run ships under the new ship text that it writes | high | low | Refresh `.claude/skills/` after P2 and reread the ship skill before P4. | open |
| R-003 | technical | A reader takes `not measured` for a pass in the governance table | low | low | The row still counts as 0 against the threshold, and ADR-0015 states it. | accepted |
