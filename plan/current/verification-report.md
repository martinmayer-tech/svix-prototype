# Verification Report - 0000001-core-api-skeleton

## What ran

- A clean clone ran `npm ci`, `npm run typecheck`, and `npm test`: 5 tests, 5 pass, 0 fail.
- `baseline-failures.mjs check` exits 0.
- Live: the agent started `src/core-api/src/server.ts` on port 3999 and called it with curl. Health, create, list, a 404 problem, and the spec answered as documented. The log held one JSON line per request.

## Results

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 CRUD | Test and live run | verified | Create returns 201 with `Location`. Read, patch, and delete return their codes. A duplicate SKU returns 409 |
| REQ-002 AC-2 Spec | Test and live run | verified | `/openapi.json` is 3.1.0 with both paths, each operation, and the named schemas |
| REQ-003 AC-3 Errors and paging | Test | verified | Five products page in three calls. Six error cases return `application/problem+json` |
| REQ-004 AC-4 Harness | Clean clone | verified | `npm ci` and `npm test` pass in a clean clone. CI job `app-tests` runs them on the PR |

## Notes

- CI runs `app-tests` in a `node:22` container. The PR checks are its live result.
