---
title: "Requirement: REQ-004 - Asymmetric signatures"
summary: "Experiments prove Ed25519 keys and `v1a` signatures."
status: "active"
version: "0.11.0"
---
# Requirement: REQ-004 - Asymmetric signatures

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000010-svix-signatures
**Source:** US-001 (roadmap row 10)
**Priority:** must-have

## User Story

As the agent, I explain when and how Svix signs with a public key.

## Functional Requirements
- E-025: `svix-server asymmetric-key generate` prints a 64-byte `whsk_` key and a 32-byte `whpk_` key. An endpoint with the `whsk_` key reports the `whpk_` key and signs with `v1a`, which Ed25519 verifies.

## Acceptance Criteria
- [ ] AC-4: Asymmetric
  - Given an endpoint with a generated key
  - When Svix delivers a message
  - Then the `v1a` signature verifies with the public key

## Dependencies
- REQ-001.
