# Verification Report - 0000009-svix-lab

## What ran

- A clean clone ran `npm ci`, `npm run typecheck`, and `npm test`: 78 tests, 78 pass, 0 fail.
- `baseline-failures.mjs check` exits 0.
- `npm run test:lab` passed 18 experiments on the live stack in 1 s, also inside a `node:22` container as CI runs it.
- `npm run test:stack` passed 3 tests, and `npm run test:e2e` passed 4 browser tests.

## Results

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 Harness | Test | verified | The offline harness tests pass. Each experiment app has a `lab-` uid, and `tempApp` deletes it after the test |
| REQ-002 AC-2 Surface | Live run | verified | E-001 and E-002 pass: health, ping, version 1.105.0, API 1.1.1, and 27 routes |
| REQ-003 AC-3 Auth | Live run | verified | E-003 to E-009 pass: error codes, org isolation, the 900 s leeway, unchecked `iss`, and the CLI token |
| REQ-004 AC-4 Applications | Live run | verified | E-010 to E-018 pass: uids, `get_if_exists`, `PUT` and `PATCH`, metadata, idempotency, paging, and error shapes |
| REQ-005 AC-5 Citations | Test | verified | `bank.test.ts` passes. 26 questions and 34 facts cite only existing experiments, and each experiment has a fact and a question |
| REQ-006 AC-6 CI | Inspection | verified | The stack job runs `npm run test:lab` in a `node:22` container with the host Docker CLI. The same command passed here |

## Notes

- E-014 first assumed that `PUT` on a missing app sets the uid from the path. The live run disproved it, so the experiment now proves the real rule.
- E-002 and E-009 first failed because `docker compose` needs `--env-file .env.local`. The harness `svixCli` adds it.
