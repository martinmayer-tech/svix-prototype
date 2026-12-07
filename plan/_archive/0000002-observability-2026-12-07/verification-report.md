# Verification Report - 0000002-observability

## What ran

- A clean clone ran `npm ci`, `npm run typecheck`, and `npm test`: 11 tests, 11 pass, 0 fail.
- `baseline-failures.mjs check` exits 0.
- Live: `npm run stack:up` started OpenObserve v1.2.0. The agent ran `core-api` with `.env.local` and created one product.
- OpenObserve search returned the `core-api` spans `POST /v1/products` and `handler - productRoutes`, the request logs, and the `products_created` metric.

## Results

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 Backend | Test and live run | verified | `stack-env.mjs` writes one file with mode 600 and prints no password. Git ignores `.env.local`. The stack started |
| REQ-002 AC-2 Package | Test | verified | A fake receiver got a server span, a log with its trace id, an HTTP metric, and the auth header |
| REQ-003 AC-3 core-api | Test and live run | verified | A create made a span with route `/v1/products`, a log with the same trace id, and `products.created` at 1 |
| AC-4 Live trace | Live run | verified | OpenObserve held the `core-api` trace, logs, and metric |

## Notes

- CI runs the fake-receiver tests. CI does not run Docker, so the live check ran here and runs again on the Mac in 0000008.
