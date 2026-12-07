---
title: "Risk Register - tests"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.9.0"
---
# Risk Register - tests

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000008-e2e-and-mac-run
**Version:** 0.9.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | operational | The trace search flakes while OpenObserve flushes | medium | low | Poll for up to 60 s | open |
| R-002 | operational | The journey test runs long in CI | low | low | One journey, with a 120 s test limit | open |
| R-003 | documentation | The Mac guide drifts from the stack | medium | medium | The guide names npm scripts where one exists | open |
