---
title: "Risk Register - partner-bff"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.7.0"
---
# Risk Register - partner-bff

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000006-partner-bff-site
**Version:** 0.7.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | security | Webhook text runs as markup in the site | low | high | `textContent` only, a strict CSP, and a test with markup in a name | open |
| R-002 | data | Out-of-order delivery leaves an old product in the mirror | medium | medium | Order by `occurredAt`, and a test delivers events out of order | open |
| R-003 | performance | Many sync calls slow the products call | medium | low | Parallel calls with a 2 s timeout | open |
