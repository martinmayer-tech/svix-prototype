---
title: "Risk Register - partner-receiver"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.5.0"
---
# Risk Register - partner-receiver

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000004-partner-receiver
**Version:** 0.5.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | security | Body parsing changes the bytes, so a valid signature fails | medium | high | The route keeps the raw string for `Webhook.verify` | open |
| R-002 | security | A timing leak on the auth compare | low | medium | `timingSafeEqual` on equal-length digests | open |
| R-003 | operational | The test receivers bind to `0.0.0.0` | low | low | Only the stack test sets `HOST` | open |
