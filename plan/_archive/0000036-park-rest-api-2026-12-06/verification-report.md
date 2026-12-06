# Verification Report - 0000036-park-rest-api

## What ran

- The pack suite ran in a clean clone of `HEAD`: 149 tests, 149 pass, 0 fail.
- `baseline-failures.mjs check` ran on that output. It exits 0.
- The park tests drive `finish-pr` in a temp repo with a local bare remote and the fake gh.
- A live read of the REST list form used the encoded `owner:branch` filter. It returned 21 PRs for the session branch and 0 for an unused chore branch.
- A live `init` with the real clock created a missing `plan/current/` folder and exited 0.

## Results

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 REST calls | Test and live list read | verified | The test sees the list then the POST, with no `gh pr` call. The live filter form returns the right PRs |
| REQ-001 AC-2 Skips and failures | Test | verified | A found PR skips the branch. A failed create ends on the feature branch. Four bad `--repo` values exit 1 with no git change |
| REQ-002 AC-3 Rules | Test | verified | Rule `resume-park` and the Park Command name the REST form and `--repo` |
| REQ-003 AC-4 Folder | Test and live use | verified | `init` created the missing folder |

## Notes

- No live park ran, because it would raise a real chore PR on `main`. The test drives the same calls against the fake gh.
