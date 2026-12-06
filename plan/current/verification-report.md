# Verification Report - 0000030-post-squash-script

## What ran

- The pack suite ran in a clean clone of `HEAD`: 128 tests, 128 pass, 0 fail.
- `baseline-failures.mjs check` ran on that output. It exits 0.
- `ci-wait.mjs checks` and `ci-wait.mjs close` ran live against the PR 16 head. Both exit 0.
- `post-squash.mjs` runs live on this feature's own records, after the squash of this PR.

## Results

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 Check runs | Test and live read | verified | Fake output covers exit 0, 1, and 3. The PR 16 read exits 0 |
| REQ-001 AC-2 Close run | Test and live read | verified | Fake output covers exit 0 and 3. The PR 16 read exits 0 |
| REQ-002 AC-3 Records | Test | verified | The fixture gets all five records, with `Merged:` at `closed_at` |
| REQ-002 AC-4 Refusal | Test | verified | Six refusal cases each exit 2 and change no file |
| REQ-003 AC-5 Step 5 | Test | verified | The check wait, squash, close wait, reset, and records appear in that order |

## Notes

- The live run of `post-squash.mjs` writes this feature's own records after the squash.
