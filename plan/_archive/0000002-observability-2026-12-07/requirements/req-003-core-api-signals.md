---
title: "Requirement: REQ-003 - core-api signals"
summary: "core-api starts with the package, so each request yields a route span, a correlated log, and metrics."
status: "active"
version: "0.3.0"
---
# Requirement: REQ-003 - core-api signals

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000002-observability
**Source:** US-001 (roadmap row 2)
**Priority:** must-have

## User Story

As an operator, I find each core-api request as a span, a log line, and a metric.

## Functional Requirements
- `core-api` starts with `node --import @svix-prototype/telemetry/register`.
- A create request makes a server span named with the route `/v1/products`.
- Each request log record carries the trace id.
- A counter `products.created` counts creates.

## Acceptance Criteria
- [ ] AC-3: core-api
  - Given core-api running against a fake receiver
  - When a test creates a product
  - Then the receiver holds a route span, a log with the same trace id, and the counter

## Dependencies
- REQ-002.
