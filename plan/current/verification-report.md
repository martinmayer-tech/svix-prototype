# Verification Report - 0000004-partner-receiver

## What ran

- A clean clone ran `npm ci`, `npm run typecheck`, and `npm test`: 27 tests, 27 pass, 0 fail.
- `baseline-failures.mjs check` exits 0.
- `npm run test:stack` passed on the live stack, on the host and in a `node:22` container on the host network.
- Svix delivered to two host receivers through `host.docker.internal`, and recorded 204 for each good attempt and 401 for the wrong token.

## Results

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 Checks | Test | verified | Missing and wrong auth, a foreign key, an old timestamp, and a changed body get 401. A bad shape and an unknown type get 422. The store stays empty. Each auth option accepts its own credential |
| REQ-002 AC-3 Store | Test | verified | A retried `svix-id` lands once. The list is newest first. The spec lists both routes |
| REQ-003 AC-4 Spec | Test | verified | `/openapi.json` holds `webhooks` for the three event types with their schemas |
| REQ-004 AC-5 Live | Live run | verified | Receiver A got created and updated. Receiver B got created only, by its filter. Svix recorded 401 for the wrong token |

## Notes

- CI job `stack-tests` runs both stack tests on each PR.
