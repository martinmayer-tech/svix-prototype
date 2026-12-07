---
title: "Discovery - 0000009-svix-lab"
summary: "Raw discovery-pass findings: what the orchestrator knew before the self-check began."
---
# Discovery - 0000009-svix-lab

> Created at the start of discovery (P0), before the first self-check answer, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the audit trail in `build-log.md`.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/ holds eight runs` |
| Git pre-flight | `Branch ccr-fecc8ded-5vh61h on origin/main 4a4bd44 plus the north star and roadmap commits.` |
| Skills inbox | `empty` |
| Track | `standard` |

## Mode Findings

### Standard iterative

- Repo instructions: None.
- Version baseline: `0.9.0` from `product.yml`.
- Backlog: empty.
- Baseline: 71 tests, 0 failures in a clean clone.

## Probe findings on the live Svix server

- `svix-server --version` prints 1.105.0. `/api/v1/openapi.json` reports API version 1.1.1 with 27 routes.
- `/api/v1/health` answers 200 with the status of the database, queue, and cache. `/api/v1/health/ping` answers 204.
- A missing or bad token gets 401 with `{"code":"authentication_failed"}`.
- The token is an HS256 JWT. `sub` names the org. A token for another org sees none of this org's applications.
- A `sub` that is not an org id gets 400 `bad_token`. A token with no `sub` gets 401.
- The server ignores `iss`, and a token with no `exp` works.
- The server allows 900 s of leeway on `exp`, `nbf`, and `iat`.
- `svix-server jwt generate` makes a token valid for 3650 days.
- A duplicate application `uid` gets 409. `get_if_exists=true` returns the existing app with 200 and leaves it unchanged.
- A uid must match `[a-zA-Z0-9-_.]`, stay within 256 characters, and not start with `app_`.
- `PUT` replaces the whole app and creates a missing one with 201. `PATCH` changes the named fields only.
- Metadata values must be strings. `throttleRate` and `rateLimit` hold the same value.
- A repeated `idempotency-key` returns the first response, even with another body.
- Lists cap `limit` at 250, return `iterator`, `prevIterator`, and `done`, and sort oldest first by default.
- Validation errors answer 422 with a `detail` list of `loc`, `msg`, and `type`.
