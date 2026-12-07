---
title: "Risk Register - event-relay"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.4.0"
---
# Risk Register - event-relay

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000003-kafka-to-svix
**Version:** 0.4.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | A publish fails after the store write, and the API loses the event | low | medium | The log and a counter record it. A later feature may add an outbox | open |
| R-002 | security | The Svix token or secret leaks into git or a log | low | medium | Both stay in `.env.local` with mode 600, and a test checks the output | open |
| R-003 | operational | The stack starts slowly in CI | medium | low | Health checks and a start wait | open |
