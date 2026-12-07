---
title: "ADR 0001: Eight-feature roadmap for the Svix partner webhooks prototype"
summary: "The goal splits into eight thin features, from a tested API skeleton to an end-to-end Playwright run."
status: "accepted"
component: "platform"
version: "0.1.0"
---
# ADR-0001 - Eight-feature roadmap for the Svix partner webhooks prototype

**Skill:** north-star
**Feature:** roadmap
**Component:** platform
**Decided by:** agent
**Date:** 2026-12-07

## Context

The north star asks for a CRUD API, a partner portal, a BFF, a site, and a webhook API per partner, and one observability system. It also asks for system API tests throughout and Playwright where the cloud allows.

## Decision

- Eight features, each with one visible outcome. The order is in `plan/roadmap.md`.
- The API skeleton comes first, so each later feature adds to a tested service.
- Observability comes second, so every later service registers with it from its first commit.
- The full CRUD API comes after the webhook path works for one resource.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Build the full CRUD API first | The API is complete early | The webhook path, the core of the proof, comes late | The proof needs the event path early |
| One feature per service | Fewer, larger PRs | Each PR is large and slow to check | Thin slices keep each PR testable |
| Observability last | Fewer early moving parts | Each service needs a retrofit | Early wiring costs less |

## Consequences

**Positive:**
- Each merged feature runs end to end for what it covers.

**Negative:**
- The API grows twice: one resource first, then the full model.
