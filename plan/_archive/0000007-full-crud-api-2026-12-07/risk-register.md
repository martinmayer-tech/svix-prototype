---
title: "Risk Register - core-api"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.8.0"
---
# Risk Register - core-api

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000007-full-crud-api
**Version:** 0.8.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | integration | A new event type breaks a downstream reader | medium | medium | Readers take types from the core-api package, and the BFF handles any type | open |
| R-002 | data | A link check misses a path | low | medium | Lines copy the price at create, and tests cover each link | open |
| R-003 | operational | The topic name says products but carries every resource | high | low | Keep the name, since a rename moves live data. ADR-0009 records it | open |
