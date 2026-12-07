---
title: "Discovery - 0000005-partner-portal"
summary: "Raw discovery-pass findings: what the orchestrator knew before the self-check began."
---
# Discovery - 0000005-partner-portal

> Created at the start of discovery (P0), before the first self-check answer, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the audit trail in `build-log.md`.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/ holds four runs` |
| Git pre-flight | `Branch ccr-fecc8ded-5vh61h on origin/main ff642ba plus the PR 32 records.` |
| Skills inbox | `empty` |
| Track | `standard` |

## Mode Findings

### Standard iterative

- Repo instructions: None.
- Version baseline: `0.5.0` from `product.yml`.
- Backlog: empty.
- Baseline: 27 tests, 0 failures in a clean clone.

## Pack findings that bear on this run

- Self-hosted Svix has no hosted app portal. The Svix Cloud portal is out of reach here, so the prototype needs its own portal.
- `application.getOrCreate` with a `uid` returned the same app twice.
- Endpoint `metadata` kept `authMode`. Svix hides the `Authorization` header value on read, so metadata is the way to show the auth option.
- `endpoint.getSecret` returned a Svix-made `whsec_` secret of 38 characters.
- `endpoint.list` accepts the app `uid` in place of the app id.
- Playwright 1.63.0 runs here with Chromium in `/opt/pw-browsers`. The image `mcr.microsoft.com/playwright:v1.63.0-noble` ships Node 24.20.0.
- No Playwright MCP server is on this session. Scripted Playwright tests stand in.
