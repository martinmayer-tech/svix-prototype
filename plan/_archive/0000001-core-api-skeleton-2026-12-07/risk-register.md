---
title: "Risk Register - core-api"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.2.0"
---
# Risk Register - core-api

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000001-core-api-skeleton
**Version:** 0.2.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | The spec drifts from the routes | low | medium | The spec comes from the route schemas, and a test checks each route | open |
| R-002 | technical | Type stripping refuses a TypeScript feature | low | low | The code uses erasable syntax only, and `tsc` checks it | open |
