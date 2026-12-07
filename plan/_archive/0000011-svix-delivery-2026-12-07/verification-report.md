# Verification Report - 0000011-svix-delivery

## What ran

- A clean clone ran `npm ci`, `npm run typecheck`, and `npm test`: 80 tests, 80 pass, 0 fail.
- `baseline-failures.mjs check` exits 0.
- `npm run test:lab` passed 39 experiments on the live stack in 62 s, with the 11 new delivery experiments.
- `npm run test:stack` passed 3 tests, and `npm run test:e2e` passed 4 browser tests.

## Results

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 Plan | Test | verified | The offline capture plan test passes: a 500, a 301 with `location`, a delayed 200, then 204 |
| REQ-002 AC-2 Outcomes | Live run | verified | E-029 to E-031 pass: any 2xx succeeds, 4xx and 5xx fail and retry, and Svix does not follow a 301 |
| REQ-003 AC-3 Retries | Live run | verified | E-032 and E-033 pass: a first retry 3 to 10 s after failure, a `nextAttempt` 4 to 6 min later, and a success ends retries |
| REQ-004 AC-4 Timeout | Live run | verified | E-034 and E-035 pass: the 30 s timeout with code 0, and the attempt record fields |
| REQ-005 AC-5 Recovery | Live run | verified | E-036 to E-039 pass: resend, recover as a `qtask_` task, status per endpoint, stats, and the message fields |
| REQ-006 AC-6 Citations | Test | verified | `bank.test.ts` passes. 54 questions and 80 facts cite only existing experiments |

## Notes

- Every delivery hypothesis held on the first live run, because a probe preceded the design.
- Two experiments first passed an `Answer` object as the plan. The typecheck refused it, so they now pass a function.
