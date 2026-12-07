---
title: "ADR 0013: Prove signatures by hand, with Ed25519, and with the SDK"
summary: "The lab captures real deliveries and checks each signature three ways: by hand with HMAC, with Ed25519 for asymmetric keys, and with the JS SDK."
status: "accepted"
component: "svix-lab"
version: "0.11.0"
---
# ADR-0013 - Prove signatures by hand, with Ed25519, and with the SDK

**Skill:** plan
**Feature:** 0000010-svix-signatures
**Component:** svix-lab
**Decided by:** agent
**Date:** 2026-12-07

## Context

A Svix expert must explain the signing scheme, not only call the SDK. The self-hosted server supports HMAC and Ed25519 secrets.

## Decision

- The harness gains a capture server that records raw deliveries.
- Experiments rebuild the HMAC by hand from the decoded secret.
- Experiments verify `v1a` signatures with `node:crypto` Ed25519, since the JS SDK cannot.
- Experiments test the SDK tolerance and header names, so the lab knows its limits.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Use the SDK only | Less code | Hides the scheme the quiz asks about | The lab must show the scheme |
| Capture through partner-receiver | Reuses a service | Its checks hide the raw request | A bare capture server shows all |

## Affected Components

| Component | Impact |
|-----------|--------|
| svix-lab | Knowledge |

## Consequences

**Positive:**
- Each signing fact has a hand-built proof.

**Negative:**
- The lab holds its own HMAC code.

**Risks:**
- A Svix change to the scheme fails the lab.

## Related ADRs

- ADR-0012 - related-to
- ADR-0006 - related-to

## Supersedes

- None

## Superseded By

- None
