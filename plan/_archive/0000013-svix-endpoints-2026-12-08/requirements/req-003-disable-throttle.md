---
title: "Requirement: REQ-003 - Disable and throttle"
summary: "Experiments prove disable and throttle."
status: "active"
version: "0.14.0"
---
# Requirement: REQ-003 - Disable and throttle

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000013-svix-endpoints
**Source:** US-001 (roadmap row 13)
**Priority:** must-have

## User Story

As the agent, I explain how to pause an endpoint and what a throttle does.

## Functional Requirements
- E-056: a disabled endpoint misses each message, and enabling it does not send the missed ones.
- E-057: the OSS server stores `throttleRate` and mirrors it as `rateLimit`, but a burst arrives without spacing.

## Acceptance Criteria
- [ ] AC-3: Pause
  - Given a disabled or throttled endpoint
  - When messages arrive
  - Then delivery matches the rule

## Dependencies
- REQ-001.
