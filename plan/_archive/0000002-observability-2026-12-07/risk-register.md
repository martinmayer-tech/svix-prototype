---
title: "Risk Register - telemetry"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.3.0"
---
# Risk Register - telemetry

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000002-observability
**Version:** 0.3.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | security | The local password leaks into git or a log | low | medium | Git ignores `.env.local`, the file has mode 600, and a test checks the output | open |
| R-002 | technical | The ESM hook misses Fastify routes | medium | medium | `@fastify/otel` registers as a plugin, and a test checks the route span | open |
| R-003 | operational | The backend is down, and services slow down | low | low | Exporters batch off the request path and drop on failure | open |
