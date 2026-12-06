# Verification Report - 0000022-review-skills

## What ran

- The pack suite ran in a clean clone of `HEAD`: 116 tests, 116 pass, 0 fail.
- `baseline-failures.mjs check` ran on that output. It exits 0.
- After the copy to `.claude/skills/`, the Claude Code harness listed `ravintio-workflow-review` as a callable skill in this session.
- The downloadable report template runs live at this north star's loop end, after the squash of this PR.

## Results

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 Skill | Live load and test | verified | The harness listed the skill. The test checks its front matter, sources, checks, and `reserve-id.mjs` |
| REQ-001 AC-2 Template | Test | verified | Each template section appears in the skill |
| REQ-002 AC-3 Template | Test | verified | The template holds all ten sections and the `not recorded` rule |
| REQ-002 AC-4 Step 6 | Test | verified | Step 6 names the template and offers the file |

## Notes

- The workflow review skill has not run on a real review yet. Its first use is the next request for a review.
- `.claude/skills/` matches `ravintio-north-star/skills/` apart from the setup manifest file.
