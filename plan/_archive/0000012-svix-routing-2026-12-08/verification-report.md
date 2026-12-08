# Verification Report - 0000012-svix-routing

## What ran

- A clean clone ran `npm ci`, `npm run typecheck`, and `npm test`: 80 tests, 80 pass, 0 fail.
- `baseline-failures.mjs check` exits 0.
- `npm run test:lab` passed 51 experiments on the live stack in 63 s, with the 12 new routing experiments.
- `npm run test:stack` passed 3 tests, and `npm run test:e2e` passed 4 browser tests.

## Results

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 Types | Live run | verified | E-040 to E-042 and E-050 pass: name rules, `PATCH` and `PUT`, schemas that do not gate payloads, archive, and expunge |
| REQ-002 AC-2 Routing | Live run | verified | E-043 to E-045 pass: type filters, channel routing and limits, and the routed endpoint list |
| REQ-003 AC-3 Identity | Live run | verified | E-046 and E-051 pass: idempotency replays, a unique `eventId`, and the inline app |
| REQ-004 AC-4 Content | Live run | verified | E-047 to E-049 pass: list filters, `with_content`, payload rules, retention, and content expunge |
| REQ-005 AC-5 Citations | Test | verified | `bank.test.ts` passes. 69 questions and 112 facts cite only existing experiments |

## Notes

- Every routing hypothesis held on the first live run, because a probe preceded the design.
- The first live P3 run failed from E-034 on, because the Docker daemon reached its time limit. After a restart, all 51 experiments passed.
