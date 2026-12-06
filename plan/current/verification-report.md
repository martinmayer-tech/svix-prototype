# Verification Report - 0000035-phase-block-script

## What ran

- The pack suite ran in a clean clone of `HEAD`: 142 tests, 142 pass, 0 fail.
- `baseline-failures.mjs check` ran on that output. It exits 0.
- The script wrote this run's log lines from U1 onwards. It closed P2 and opened P3, and the check passes P0 to P2.
- On the live log, `open 4` while P3 was open exited 2 and left the file as it was.
- `summary` runs live at this run's P4.

## Results

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 Blocks | Test and live use | verified | P2 closed at 156 seconds, and P3 opened, on this run's log |
| REQ-001 AC-2 Summary | Test, live at ship | verified | A full script-written log passes `build-log-check.mjs` |
| REQ-001 AC-3 Refusals | Test and live use | verified | Thirteen refusal cases each exit 2 with no change. The live `open 4` refusal matched |
| REQ-002 AC-4 Rules | Test | verified | The four rules name `init`, `open`, `close`, and `summary` |

## Notes

- P0 and P1 of this run used the scratch helper, because the script did not exist yet.
