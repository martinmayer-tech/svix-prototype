# Verification Report - 0000029-ci-pack-tests

## What ran

- The pack suite ran in a clean clone of `HEAD`: 119 tests, 119 pass, 0 fail.
- `baseline-failures.mjs check` ran on that output. It exits 0.
- In P0, the suite passed in a fresh clone with no git identity and a shell-expanded glob.
- The `pack-tests` job runs live on this feature's PR. Ship waits for its check run before the squash.

## Results

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 Command | Test | verified | The last step runs `node --test ravintio-north-star/tests/*.test.mjs` |
| REQ-001 AC-2 Trigger and scope | Test | verified | The guard skips the close event, and the job has `contents: read` and no write scope |
| REQ-002 AC-3 Identical files | Test | verified | The two workflow files match |
| REQ-002 AC-4 Live run | Live CI run | verified at ship | Ship reads the `pack-tests` check run on the PR head before the squash |

## Notes

- AC-4 needs the PR, so its evidence comes from the ship CI wait.
