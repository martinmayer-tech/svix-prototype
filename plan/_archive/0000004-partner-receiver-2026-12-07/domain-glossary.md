---
title: "Domain Glossary - partner-receiver"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.5.0"
---
# Domain Glossary - partner-receiver

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000004-partner-receiver
**Version:** 0.5.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Auth option | The credential a partner endpoint expects on top of the signature: none, bearer, API key, or basic | endpoint auth | partner-receiver |
| Signing secret | The `whsec_` secret that Svix signs each webhook with | endpoint secret | partner-receiver |
| svix-id | The message id header that stays the same across retries | message id | partner-receiver |
