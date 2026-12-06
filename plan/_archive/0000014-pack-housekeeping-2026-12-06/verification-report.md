# Verification Report - 0000014-pack-housekeeping

## What ran

- The pack suite ran in a clean clone of `HEAD`: 102 tests, 102 pass, 0 fail.
- `baseline-failures.mjs check` ran on that TAP output. It exits 0.
- `diff -rq` on both tree pairs listed only `.ravintio-manifest`.
- The live `.claude/` guard blocked a rebase command in this session. Its message named the `--input` create form.
- `setup.sh claude-code` ran in a scratch repo with a one-line `.gitignore`. It appended all four required lines.
- The repo `.gitignore` now ignores `plan/.run-speed` and `plan/.orchestrator-loaded`. `git check-ignore` confirms both.

## Results

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 Real pack trees | Test | verified | `housekeeping.test.mjs` reads rule `p0-gate-pack-paths` |
| REQ-001 AC-2 Copy and diff | Live run and test | verified | P2 copied six files to `.claude/`. The P3 diff found no drift |
| REQ-002 AC-3 Ship rule | Test | verified | Rule `shp-pr-request-file` names the Write tool and the create call |
| REQ-002 AC-4 Guard message | Live run and test | verified | The live hook printed the create form in this session |
| REQ-003 AC-5 Ignore lines | Live run and test | verified | `setup.sh` appended the lines in a scratch repo. The test reads the `setup.ps1` list |

## Notes

- This host has no PowerShell, so `setup.ps1` did not run. The test reads its required list, which matches `setup.sh`.
