# Verification Report - 0000012-deleted-branch-reset

## What ran

- The pack suite ran in a clean clone of `HEAD`: 93 tests, 93 pass, 0 fail.
- A scratch clone at base `b93f95d` ran the updated `tests/north-star.test.mjs`: 4 pass, 2 fail.
- The live loop ran the new Step 5 rule after PR 6. The agent waited for the close run, then reset with `git checkout -B` to `origin/main`.
- At the first push of this feature, `git ls-remote --heads` returned no branch. `git push -u` with no force created it at `86e3cad`.
- The CI scripts ran locally. Each exits 0.

## Results

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 Wait first | Test and live run | verified | `north-star.test.mjs` checks that the close-run wait comes before the lease push. The loop waited for run completion after PR 6 |
| REQ-001 AC-2 Push by remote state | Live run | verified | The remote branch was gone after PR 6. The plain push with `-u` restored it. The lease case is not reachable on this host while CI deletes every branch |
| REQ-001 AC-3 Decision record | Test | verified | `docs/adr/0008-session-branches.md` ends with a revision that names ADR-0016 |

## Notes

- AC-2 has one branch verified live, the deleted case. The lease case rests on the skill text and the test. On this host CI always deletes the branch.
- `.claude/skills/` matches `ravintio-north-star/skills/` apart from the setup manifest file.
