# Verification Report - 0000003-kafka-to-svix

## What ran

- A clean clone ran `npm ci`, `npm run typecheck`, and `npm test`: 22 tests, 22 pass, 0 fail.
- `baseline-failures.mjs check` exits 0.
- `npm run test:stack` passed on the live stack, on the host and in a `node:22` container on the host network. The warm path took 119 ms.
- OpenObserve held traces that span both `core-api` and `event-relay`, and Svix server spans through the Collector.

## Results

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 Stack | Test and live run | verified | An older `.env.local` keeps its login and gains the new keys. The token verifies with the secret and lists Svix applications |
| REQ-002 AC-2 Events | Test and live run | verified | Create, update, and delete publish three events in order. Each matches its schema. Kafka held the event with a `traceparent` header |
| REQ-003 AC-3 Relay | Test | verified | Two applications get one message each after a double delivery. Invalid events send nothing. A Svix failure throws |
| REQ-004 AC-4 Path | Live run | verified | A product create reached a new Svix application in 119 ms with its schema-shaped payload |

## Notes

- CI job `stack-tests` runs the stack test on each PR. Its result on the PR is the CI evidence.
