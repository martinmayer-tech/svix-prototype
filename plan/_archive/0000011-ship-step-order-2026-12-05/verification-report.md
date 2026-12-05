# Verification Report - 0000011-ship-step-order

## What ran

- The pack suite ran in a clean clone of `HEAD` after the last fix: 91 tests, 91 pass, 0 fail.
- A scratch clone at base `e7d73ff` ran the new `tests/ship-order.test.mjs`: 1 pass, 6 fail. The one pass covers a recorded CI marker, which the old code already printed.
- `workflow-metrics.mjs` ran on the two real archives and on a temp folder with no marker.
- The REST runs call ran against the PR 5 head to check the fields that Step 5 reads.
- The CI scripts ran locally: backlog index, prose check and diff, docs check, archetype gates, consistency check, and `check-pr-into-main`. Each exits 0.

## Results

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 Version first | Test | verified | `ship-order.test.mjs` test 1. `skills/ravintio-ship/SKILL.md:64` is Step 4, the version bump. Step 5, the archive, is at line 70 |
| REQ-001 AC-2 No fast batch | Test | verified | `ship-order.test.mjs` test 2. `SKILL.md:193` states that ship has no fast batch |
| REQ-001 AC-3 Reference order | Test | verified | `ship-order.test.mjs` test 3 on the Ship Phase section of `pipeline-reference.md` |
| REQ-002 AC-1 No refused command | Search | verified | No skill names `gh run view`, and no rule names the old marker order |
| REQ-002 AC-2 Post-merge commit | CLI and test | verified | The REST call returns `run_started_at` and `updated_at` for two runs on one head. Step 5 now names the earliest run |
| REQ-002 AC-3 Report row | CLI | verified | A folder with no marker prints `not measured`. The 0000003 archive prints `8 (run 47576412601)` |

## Notes

- Self-correction: the REST call showed a second run per head, from the PR close event. Step 5 item 8 now names the earliest run. One `Rework:` line records it.
- `.claude/skills/` matches `ravintio-north-star/skills/` apart from the setup manifest file.
- A grep for ship "Step 4" to "Step 6" outside the ship skill finds no stale reference.
