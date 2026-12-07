# Verification Report - 0000010-svix-signatures

## What ran

- A clean clone ran `npm ci`, `npm run typecheck`, and `npm test`: 79 tests, 79 pass, 0 fail.
- `baseline-failures.mjs check` exits 0.
- `npm run test:lab` passed 28 experiments on the live stack, with the 10 new signature experiments.
- `npm run test:stack` passed 3 tests, and `npm run test:e2e` passed 4 browser tests.

## Results

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 Capture | Test | verified | The offline capture test passes. Every signature experiment reads raw deliveries through it |
| REQ-002 AC-2 Scheme | Live run | verified | E-019 and E-020 pass. The hand-built HMAC matches the `v1` signature |
| REQ-003 AC-3 Secrets | Live run | verified | E-021 to E-024 pass: 24-byte default, 24 to 75 bytes custom, two and three signatures after rotation, and a chosen key |
| REQ-004 AC-4 Asymmetric | Live run | verified | E-025 passes. The `v1a` signature verifies with Ed25519 and the `whpk_` key |
| REQ-005 AC-5 SDK | Live run | verified | E-026 to E-028 pass: `v1` only, a return of `undefined`, 300 s skew, the tamper check, and `webhook-*` names |
| REQ-006 AC-6 Citations | Test | verified | `bank.test.ts` passes. 41 questions and 58 facts cite only existing experiments |

## Notes

- E-023 and E-024 first expected 204 from `rotate`. The live server answers 200.
- E-026 and E-028 first expected `verify` to return the payload. SDK 2.11.2 returns `undefined`.
