# Verification Report - 0000020-run-metrics

## What ran

- The pack suite ran in a clean clone of `HEAD`: 108 tests, 108 pass, 0 fail.
- `baseline-failures.mjs check` ran on that output. It exits 0.
- `build-log-close.mjs` closed a copy of the 0000014 build log at the PR 9 close time. P4 went from 0 to 2 minutes, and the total went to 7. `build-log-check.mjs` exits 0 on the result.
- `workflow-metrics.mjs` ran on this run's live build log. Its one rework names `U1-close`, and the dispatch table counts it under `code | inline`.
- P3 found that `merge-guard` blocks a read of `merged_at`. Step 5 now reads `closed_at`.

## Results

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 Close the block | Live run and test | verified | The PR 9 log copy closed at its real time and passed the check |
| REQ-001 AC-2 Step 5 runs it | Test | verified | `run-metrics.test.mjs` reads Step 5 for the script and `closed_at` |
| REQ-002 AC-3 Unit form | Live run and test | verified | This run's rework counts under `code | inline` |
| REQ-002 AC-4 REQ form | Test | verified | A marker with no unit still counts as unclassified when no REQ id matches |

## Notes

- `.claude/skills/` matches `ravintio-north-star/skills/` apart from the setup manifest file.
