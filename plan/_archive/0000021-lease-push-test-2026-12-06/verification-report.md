# Verification Report - 0000021-lease-push-test

## What ran

- The pack suite ran in a clean clone of `HEAD`: 112 tests, 112 pass, 0 fail.
- `baseline-failures.mjs check` ran on that output. It exits 0.
- `branch-reset.mjs` ran against temp bare remotes in `tests/branch-reset.test.mjs`. The lease path, the upstream path, and the dirty-tree refusal each ran. The file runs in under 1 second.
- A name with a space exits 2 before any git call.
- The live host run comes after the squash of this PR. Step 5 now calls the script.

## Results

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 Lease path | Bare-remote run | verified | The remote branch moved from the old commit to the squash commit |
| REQ-001 AC-2 Upstream path | Bare-remote run | verified | The remote gained the branch at the squash commit, with its upstream set |
| REQ-001 AC-3 Dirty tree | Bare-remote run | verified | Exit 2, and the remote ref stayed at the old commit |
| REQ-002 AC-4 Step 5 calls it | Test | verified | Step 5 names the script after the close-run wait |

## Notes

- `.claude/skills/` matches `ravintio-north-star/skills/` apart from the setup manifest file.
