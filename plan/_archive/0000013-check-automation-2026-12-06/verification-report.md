# Verification Report - 0000013-check-automation

## What ran

- The pack suite ran in a clean clone of `HEAD`: 99 tests, 99 pass, 0 fail.
- `baseline-failures.mjs check` ran on that TAP output against the P0 baseline. It exits 0 in 35 ms.
- `record` ran on the live TAP output of the pack suite. It wrote `None.` in 26 ms.
- A scratch node:test file with a failed test, a failed subtest, and a skip ran through `check`. It printed `new: fails top` and `new: parent`, and exited 1.
- P2 ran `docs-check.mjs ship --base origin/main` before the full suite. It exits 0.

## Results

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 Record on TAP | Live run and test | verified | `record` wrote `None.` from the live suite output. `tests/baseline-failures.test.mjs` covers failures, subtests, and the missing totals line |
| REQ-001 AC-2 Check on TAP | Live run and test | verified | The P3 `check` ran on the clean-clone output. The scratch run printed `new:` lines for top-level failures only |
| REQ-002 AC-3 Check before the suite | Live run and test | verified | The P2 build log shows the docs ship check before the full suite. `tests/gates.test.mjs` checks the rule order |

## Notes

- `.claude/skills/` matches `ravintio-north-star/skills/` apart from the setup manifest file.
