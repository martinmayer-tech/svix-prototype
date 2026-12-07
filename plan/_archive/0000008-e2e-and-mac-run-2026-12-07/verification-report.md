# Verification Report - 0000008-e2e-and-mac-run

## What ran

- A clean clone ran `npm ci`, `npm run typecheck`, and `npm test`: 71 tests, 71 pass, 0 fail.
- `baseline-failures.mjs check` exits 0.
- `npm run test:stack` passed on the live stack: 3 tests, 3 pass.
- `npm run test:e2e` passed 4 browser tests, with the new journey test. The journey test took 8.5 s, or 34.6 s with its services.

## Results

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 Registration | Live run | verified | The test signed in to the portal and added a Basic endpoint. The page showed the signing secret and never the credential. The partner site opened |
| REQ-002 AC-2 Journey | Live run | verified | The site feed showed five webhooks: product, customer, order created, and two status steps. No category event arrived. The product row showed the price and `In sync`. Axe found no serious issue |
| REQ-003 AC-3 Deliveries | Live run | verified | The portal endpoint page showed five succeeded attempts |
| REQ-004 AC-4 Traces | Live run | verified | The OpenObserve search API listed spans from all six services since the test start |
| REQ-005 AC-5 Guide | Inspection | verified | `docs/mac-run-guide.md` lists eight checks with steps and expected results. The README links it. The docs and prose checks pass |

## Notes

- The Docker daemon reached its background time limit during P3. The agent restarted it and the stack, then ran the live suites.
- The Mac checks in the guide need the human's Mac. They stay open until that run.
