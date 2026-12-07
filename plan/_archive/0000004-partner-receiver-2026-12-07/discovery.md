---
title: "Discovery - 0000004-partner-receiver"
summary: "Raw discovery-pass findings: what the orchestrator knew before the self-check began."
---
# Discovery - 0000004-partner-receiver

> Created at the start of discovery (P0), before the first self-check answer, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the audit trail in `build-log.md`.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/ holds three runs` |
| Git pre-flight | `Branch ccr-fecc8ded-5vh61h on origin/main 4183256 plus the PR 31 records.` |
| Skills inbox | `empty` |
| Track | `standard` |

## Mode Findings

### Standard iterative

- Repo instructions: None.
- Version baseline: `0.4.0` from `product.yml`.
- Backlog: empty.
- Baseline: 22 tests, 0 failures in a clean clone.

## Pack findings that bear on this run

- Svix delivered a signed webhook from its container to a host process at `172.17.0.1`. `Webhook.verify` from the `svix` SDK accepted the signature.
- An endpoint with `eventTypes: ["product.created"]` got the created event and not the deleted one.
- An endpoint `secret` given at create time worked as the signing secret.
- Svix ignored `headers` on endpoint create. `endpoint.setHeaders` added the `Authorization` header to each delivery, and Svix marks that header sensitive.
- The delivery attempt read status `0` with response code 200.
- The webhook carried `svix-id`, `svix-timestamp`, and `svix-signature`, with user agent `Svix-Webhooks/1.105.0`.
