---
title: "Discovery - 0000013-svix-endpoints rework 1"
summary: "Light rework of PR 42 after three failed CI attempts."
---
# Discovery - 0000013-svix-endpoints rework 1

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/` holds thirteen runs |
| Git pre-flight | `Branch ccr-fecc8ded-5vh61h at 6958209, the PR 42 head.` |
| Skills inbox | `empty` |
| Track | `light` |

## Trigger

- The human chose a light rework run inside PR 42 on 2026-12-08, after CI failed 3 of 5 attempts.

## Findings

- Attempt 1 failed lab E-017. Commit `6958209` fixed it.
- Attempt 2 failed stack `REQ-004`. `test:stack` runs its three files in parallel. Their relays share one Kafka group and race on event type upserts.
- Attempt 3 failed lab E-047. It assumed two messages sent in the same second list newest first.
- Svix ids are KSUIDs. A KSUID holds the creation second, then a random payload. Lists sort by id, so same-second objects list in random order.
- E-036 asserts attempt order within one second, so it has the same flaw.
