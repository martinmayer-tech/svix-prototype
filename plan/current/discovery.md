---
title: "Discovery - 0000013-svix-endpoints"
summary: "Raw discovery-pass findings: what the orchestrator knew before the self-check began."
---
# Discovery - 0000013-svix-endpoints

> Created at the start of discovery (P0), before the first self-check answer, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the audit trail in `build-log.md`.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/ holds twelve runs` |
| Git pre-flight | `Branch ccr-fecc8ded-5vh61h on origin/main 9934c83 plus the PR 41 records.` |
| Skills inbox | `empty` |
| Track | `standard` |

## Mode Findings

### Standard iterative

- Repo instructions: None.
- Version baseline: `0.13.0` from `product.yml`.
- Backlog: empty.
- Baseline: 80 tests, 0 failures in a clean clone.

## Probe findings on the live Svix server

- An endpoint `uid` is unique per app. A duplicate gets 409, and `GET` works by uid.
- An endpoint URL must use http or https. `metadata` values must be strings. `throttleRate` must be at least 1.
- Custom headers set by `PUT .../headers` reach the receiver. `GET` hides `Authorization` and lists it under `sensitive`.
- Svix refuses headers with the `svix-` prefix, `Content-Type`, and `User-Agent`.
- `PATCH .../headers` with a `null` value removes that header.
- A disabled endpoint gets no message, and the message does not list it. Enabling it again does not send the missed message.
- With `throttleRate` 1, four messages arrived within 20 ms. The OSS server did not space them.
- `PUT` on an endpoint clears `description`, `uid`, `metadata`, and `channels`, but keeps the custom headers.
- `send-example` needs an event type schema with `examples`. Without one it gets 400 `invalid_scheme`. It sends the first example.
- `app-portal-access` answers a token and a URL. The URL is `https://docs.svix.com/app-portal/oss`, because the OSS server has no hosted portal.
- The portal token names the app as `sub` and lasts 672 h. It reads its own app and endpoints, creates endpoints, and gets 403 on the app list and 404 on other apps.
- `/auth/logout` answers 501, and the token keeps working.
