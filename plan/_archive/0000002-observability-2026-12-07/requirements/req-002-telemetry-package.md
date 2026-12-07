---
title: "Requirement: REQ-002 - Telemetry package"
summary: "src/telemetry starts the OpenTelemetry SDK with OTLP HTTP exporters for traces, metrics, and logs."
status: "active"
version: "0.3.0"
---
# Requirement: REQ-002 - Telemetry package

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000002-observability
**Source:** US-001 (roadmap row 2)
**Priority:** must-have

## User Story

As a service author, I load one module at start. My service then reports all three signals.

## Functional Requirements
- `@svix-prototype/telemetry/register` registers the ESM hook and starts the SDK.
- The SDK exports traces, metrics, and logs over OTLP HTTP with JSON, set by the `OTEL_*` variables.
- Instrumentations cover HTTP, Fastify routes, and Pino logs.
- `OTEL_SDK_DISABLED=true` turns it off.

## Acceptance Criteria
- [ ] AC-2: Package
  - Given a fake OTLP receiver
  - When a service starts with the package and serves one request
  - Then the receiver gets traces, metrics, and logs with the service name

## Dependencies
- REQ-001.
