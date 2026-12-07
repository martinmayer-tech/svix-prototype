---
title: "ADR 0011: Eight-feature roadmap to learn Svix through live experiments"
summary: "The learning goal splits into a lab with a quiz bank, six topic features, and a final quiz feature."
status: "accepted"
component: "platform"
version: "0.9.0"
---
# ADR-0011 - Eight-feature roadmap to learn Svix through live experiments

**Skill:** north-star
**Feature:** roadmap
**Component:** platform
**Decided by:** agent
**Date:** 2026-12-07

## Context

The north star asks the agent to experiment with this repo and learn Svix well enough to answer an expert quiz. The self-hosted Svix server in the stack reports API version 1.1.1 and serves 27 routes. Its configuration lives in environment variables and a config file.

## Decision

- Each fact the agent learns needs a live experiment as its proof. A fact with no passing test does not enter the knowledge base.
- Row 9 builds a lab workspace with an experiment harness, the knowledge base under `docs/svix/`, and a quiz bank that cites each experiment.
- Rows 10 to 14 each cover one topic: signatures, delivery, routing, endpoint options, and server settings.
- Row 15 tries Svix Bridge, which reads Kafka itself, against the custom relay.
- Row 16 adds a study guide and a quiz runner over the whole bank.
- Each topic row adds its own quiz questions, so the bank grows with the proof.
- Server settings that need a restart run on a second, lab-only Svix instance. The shared stack keeps its settings.
- Redis may run as a Svix queue in the lab instance. It holds Svix's own queue, not product data, as Postgres does for Svix today.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Read the docs and write notes only | Fast | No proof, and the docs cover Svix Cloud features that the self-hosted server lacks | The quiz needs facts proved on this server |
| One large feature for all topics | One PR | A large PR is slow to check, and a failure blocks every topic | Thin slices keep each PR testable |
| Change the shared stack for each setting | No second instance | Breaks the partner tests that depend on the current settings | A lab instance keeps the prototype stable |

## Consequences

**Positive:**
- Every quiz answer points at a test that passed in CI.

**Negative:**
- Svix Cloud features such as transformations stay out of the proof, since the self-hosted server lacks them. The knowledge base marks them as not tested.
