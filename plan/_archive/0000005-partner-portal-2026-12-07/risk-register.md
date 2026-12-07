---
title: "Risk Register - partner-portal"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.6.0"
---
# Risk Register - partner-portal

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000005-partner-portal
**Version:** 0.6.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | security | A CSRF or XSS flaw lets a page act for a partner | low | high | CSRF tokens, escaping, CSP, and a test for each | open |
| R-002 | security | A partner reaches another partner's endpoint | low | high | Svix calls use the session app uid, and a test tries it | open |
| R-003 | operational | Playwright differs between here and CI | medium | low | Pin 1.63.0 and use the matching image | open |
