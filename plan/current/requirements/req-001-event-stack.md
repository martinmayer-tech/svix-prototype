---
title: "Requirement: REQ-001 - Kafka and Svix stack"
summary: "The local stack runs Kafka, Svix with its Postgres, and a Collector, with a Svix token in `.env.local`."
status: "active"
version: "0.4.0"
---
# Requirement: REQ-001 - Kafka and Svix stack

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000003-kafka-to-svix
**Source:** US-001 (roadmap row 3)
**Priority:** must-have

## User Story

As an operator, I start Kafka and Svix with one command and get a working Svix token.

## Functional Requirements
- `deploy/compose.yaml` adds `kafka`, `svix-db`, `svix`, and `otel-collector`. Each port binds to `127.0.0.1`.
- `stack-env.mjs` adds `SVIX_DB_PASSWORD`, `SVIX_JWT_SECRET`, `SVIX_API_TOKEN`, `SVIX_SERVER_URL`, `KAFKA_BROKERS`, and `O2_AUTH_HEADER` when missing, and keeps the other keys.
- `SVIX_API_TOKEN` is an HS256 JWT that `SVIX_JWT_SECRET` signs, with issuer `svix-server`.
- The Collector forwards Svix traces to OpenObserve.

## Acceptance Criteria
- [ ] AC-1: Stack
  - Given an `.env.local` from 0.3.0
  - When the operator runs `stack-env.mjs`
  - Then the file keeps its login, gains the new keys, and the token verifies with the secret

## Dependencies
- None.
