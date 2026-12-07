---
title: "Discovery - 0000011-svix-delivery"
summary: "Raw discovery-pass findings: what the orchestrator knew before the self-check began."
---
# Discovery - 0000011-svix-delivery

> Created at the start of discovery (P0), before the first self-check answer, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the audit trail in `build-log.md`.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/ holds ten runs` |
| Git pre-flight | `Branch ccr-fecc8ded-5vh61h on origin/main d8716eb plus the PR 39 records.` |
| Skills inbox | `empty` |
| Track | `standard` |

## Mode Findings

### Standard iterative

- Repo instructions: None.
- Version baseline: `0.11.0` from `product.yml`.
- Backlog: empty.
- Baseline: 79 tests, 0 failures in a clean clone.

## Probe findings on the live Svix server

- Any 2xx answer counts as success, 202 included. The attempt records status 0.
- 4xx and 5xx answers both count as failure, status 2, and Svix retries both.
- Svix does not follow a 301. It records the 301 as a failure and retries.
- The first retry came 4 to 6 s after the first failure. After the second failure, `nextAttempt` sat 5 min later.
- A success on a retry ends the retries.
- The request timeout is 30 s. A timed-out attempt records status code 0, `request timed out`, and a duration near 30000 ms.
- An attempt holds `id`, `msgId`, `endpointId`, `url`, `status`, `statusText`, `response`, `responseStatusCode`, `responseDurationMs`, `timestamp`, and `triggerType`.
- `triggerType` 0 marks a scheduled attempt and 1 a manual one.
- `resend` answers 202 and adds a manual attempt.
- `recover` with `since` answers 202 with a `qtask_` task of type `endpoint.recover`. It resends each failed message as a manual attempt.
- `GET /msg/{id}/endpoint` lists each endpoint's delivery status and `nextAttempt`.
- Endpoint stats count `success`, `pending`, `sending`, `fail`, and `canceled`.
