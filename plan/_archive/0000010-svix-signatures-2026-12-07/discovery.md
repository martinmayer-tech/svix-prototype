---
title: "Discovery - 0000010-svix-signatures"
summary: "Raw discovery-pass findings: what the orchestrator knew before the self-check began."
---
# Discovery - 0000010-svix-signatures

> Created at the start of discovery (P0), before the first self-check answer, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the audit trail in `build-log.md`.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/ holds nine runs` |
| Git pre-flight | `Branch ccr-fecc8ded-5vh61h on origin/main eb92087 plus the PR 38 records.` |
| Skills inbox | `empty` |
| Track | `standard` |

## Mode Findings

### Standard iterative

- Repo instructions: None.
- Version baseline: `0.10.0` from `product.yml`.
- Backlog: empty.
- Baseline: 78 tests, 0 failures in a clean clone.

## Probe findings on the live Svix server

- Each delivery carries `svix-id`, `svix-timestamp`, and `svix-signature`, plus `user-agent: Svix-Webhooks/1.105.0`.
- `svix-id` equals the message id. `svix-timestamp` holds Unix seconds.
- The body is the payload as compact JSON. Svix keeps the key order and removes whitespace.
- `svix-signature` reads `v1,{base64}`: HMAC-SHA256 over `{id}.{timestamp}.{body}`, keyed by the base64-decoded part of `whsec_...`.
- A new endpoint gets a `whsec_` secret of 24 random bytes.
- A custom secret on create needs 24 to 75 bytes. 23 or 76 bytes get 422. A value with no `whsec_` prefix gets 422.
- After one rotation, a delivery carries two signatures separated by a space. After two, it carries three.
- `rotate` takes an optional chosen `key`. A short key gets 422.
- `svix-server asymmetric-key generate` prints a `whsk_` secret key of 64 bytes and a `whpk_` public key of 32 bytes.
- An endpoint made with a `whsk_` secret reports the `whpk_` key on its secret route. Its deliveries carry `v1a,{base64}`, an Ed25519 signature over the same string.
- The JS SDK `Webhook` class verifies `v1` and fails on `v1a`.
- The SDK allows 300 s of timestamp skew each way, rejects a changed body, and also reads `webhook-*` header names.
