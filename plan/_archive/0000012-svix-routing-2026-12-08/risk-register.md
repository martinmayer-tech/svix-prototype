---
title: "Risk Register - svix-lab"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.13.0"
---
# Risk Register - svix-lab

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000012-svix-routing
**Version:** 0.13.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | operational | Event types pile up in the shared org | medium | low | Each test expunges its types | open |
| R-002 | operational | A delivery check flakes on timing | low | low | Wait until an unfiltered control endpoint has every message | open |
