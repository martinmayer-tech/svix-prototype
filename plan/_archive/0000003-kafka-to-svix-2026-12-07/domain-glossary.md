---
title: "Domain Glossary - event-relay"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.4.0"
---
# Domain Glossary - event-relay

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000003-kafka-to-svix
**Version:** 0.4.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Event type | A named kind of change with its own payload schema, such as `product.created` | webhook type | event-relay |
| Partner application | The Svix application that holds one partner's endpoints | Svix app | event-relay |
| Relay | The service that moves events from Kafka to Svix | event-relay | event-relay |
