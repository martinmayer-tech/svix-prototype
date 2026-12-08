# Verification Report - 0000013-svix-endpoints

## What ran

- A clean clone ran `npm ci`, `npm run typecheck`, and `npm test`: 80 tests, 80 pass, 0 fail.
- `baseline-failures.mjs check` exits 0.
- `npm run test:lab` passed 62 experiments on the live stack in 66 s, with the 11 new endpoint experiments.
- `npm run test:stack` passed 3 tests, and `npm run test:e2e` passed 4 browser tests.

## Results

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 Fields | Live run | verified | E-052 and E-058 pass: uid, URL scheme, metadata, throttle, version, `PUT`, `PATCH`, and delete |
| REQ-002 AC-2 Headers | Live run | verified | E-053 to E-055 pass: delivered headers, the hidden `Authorization`, forbidden keys, and `PATCH` removal |
| REQ-003 AC-3 Pause | Live run | verified | E-056 and E-057 pass: no backfill after disable, and no throttle spacing in the OSS server |
| REQ-004 AC-4 Example | Live run | verified | E-059 passes: the first schema example, `invalid_scheme`, and 404 |
| REQ-005 AC-5 Portal | Live run | verified | E-060 to E-062 pass: the docs URL, the 672 h token, its scope, and logout 501 |
| REQ-006 AC-6 Citations | Test | verified | `bank.test.ts` passes. 83 questions and 141 facts cite only existing experiments |

## Notes

- E-058 first expected an endpoint to leave out a cleared uid, as an app does. The endpoint answers `null`.
