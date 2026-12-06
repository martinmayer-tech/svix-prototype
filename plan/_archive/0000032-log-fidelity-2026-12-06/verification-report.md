# Verification Report - 0000032-log-fidelity

## What ran

- The pack suite ran in a clean clone of `HEAD`: 137 tests, 137 pass, 0 fail.
- `baseline-failures.mjs check` ran on that output. It exits 0.
- The agent added seconds rows to this run's live build log. A copy with a wrong P2 value failed the check with the new finding text.
- A RED and a GREEN on a scratch log, with the real clock, landed in the same second. The GREEN exited 2 and left the log as it was.

## Results

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 Check | Test and live log | verified | The check flagged `P2: Wall clock (s) 200 differs from the 207 seconds between Start and End` |
| REQ-001 AC-2 Close | Test | verified | The close test sets P4 to 125 seconds and the total to 365. The live run is this feature's post-squash step |
| REQ-002 AC-3 Refusal | Test and live use | verified | The real clock refusal exited 2 with no change |
| REQ-002 AC-4 Rule | Test | verified | Rule `imp-marker-timing` names the check between RED and GREEN, and the docs ship check |

## Notes

- The plan dropped the test that checks every archived log. Check 6 reads git history, which old archives fail for other reasons.
