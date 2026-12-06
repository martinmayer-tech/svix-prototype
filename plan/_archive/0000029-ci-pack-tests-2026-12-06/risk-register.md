---
title: "Risk Register - ravintio-north-star"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.10.0"
---
# Risk Register - ravintio-north-star

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000029-ci-pack-tests
**Version:** 0.10.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | operational | A test depends on the local machine and fails on the runner | low | medium | The P0 probe passed in a fresh clone with no git identity. AC-4 checks the live run. | open |
| R-002 | security | The job runs PR code with a write token | low | high | The job has `contents: read` and checks out with `persist-credentials: false`. | open |
