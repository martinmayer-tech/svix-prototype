# Verification Report - 0000041-run-scripts

## What ran

- The pack suite ran in a clean clone of `HEAD`: 159 tests, 159 pass, 0 fail.
- `baseline-failures.mjs check` ran on that output. It exits 0.
- Live start: `run-start.mjs 0000042-park-dry-run` ran in a clone of `HEAD` with row 16 set to `shipped`. It set row 17 to `active`, wrote the sentinels, and opened P0. A second call exited 2.
- Live archive: `run-archive.mjs` ran on a copy of the 0000040 run in the same clone. It wrote the report, copied 16 files, and removed `plan/current/` and the sentinels.

## Results

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 Start | Test and live run | verified | The row, the change-log line, the three sentinels, and the P0 block match. Each refusal exits 2 with no change |
| REQ-002 AC-2 Archive | Test and live run | verified | The P0 to P3 rows match the typed 0000040 table. P4 reads 90 seconds, the time `post-squash.mjs` set at the merge |
| REQ-003 AC-3 Rules | Test | verified | The three P0 rules, ship Steps 5, 6, and 8, and the template name the scripts |

## Notes

- The typed 0000040 table holds a note line on the 1-second P0. The agent now writes such notes in its own sections.
