---
title: "Requirement: REQ-002 - Headers and HMAC"
summary: "Experiments prove the delivery headers, the body form, and the HMAC scheme."
status: "active"
version: "0.11.0"
---
# Requirement: REQ-002 - Headers and HMAC

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000010-svix-signatures
**Source:** US-001 (roadmap row 10)
**Priority:** must-have

## User Story

As the agent, I verify a Svix signature without the SDK.

## Functional Requirements
- E-019: `svix-id` equals the message id, `svix-timestamp` holds Unix seconds, and the user agent is `Svix-Webhooks/1.105.0`. The body is compact JSON in the sent key order.
- E-020: HMAC-SHA256 over `{id}.{timestamp}.{body}`, keyed by the decoded `whsec_` secret, matches `v1,{base64}`.

## Acceptance Criteria
- [ ] AC-2: Scheme
  - Given a captured delivery
  - When the experiment signs the content by hand
  - Then the result matches the header

## Dependencies
- REQ-001.
