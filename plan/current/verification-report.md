# Verification Report - 0000001-ravintio-north-star

## What ran

- The agent ran a P3 check script at 2026-12-05T20:25Z. It drives the installed hooks through `.claude/hooks/enforcement/guard-run.mjs`, the way Claude Code runs them.
- Temp repos under `$TMPDIR` held the unconfirmed-design case and the north-star cases. Each run removed its temp repo.
- A fresh clone of `HEAD` ran `setup.sh claude-code`, then `prose-check` and `--doctor`.
- The suite ran with `node --test 'ravintio-north-star/tests/*.test.mjs'`: 69 tests, 69 pass, 0 fail.
- Nothing ran against a production system or with a credential.

## Results

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 Template present | File inspection | unverified (docs only) | `templates/north-star.template.md` holds Goal, Limits, Quality bar, and Status |
| REQ-001 AC-2 Missing north star | CLI | verified | `resume-detect.mjs` prints `north star missing` for no file and for the unfilled template |
| REQ-001 AC-3 Only question | File inspection | unverified (docs only) | `skills/ravintio-north-star/SKILL.md` Step 1 asks only for the north star |
| REQ-002 AC-1 Template present | File inspection | unverified (docs only) | `templates/roadmap.template.md` has the six columns and a change log |
| REQ-002 AC-2 Roadmap before P0 | CLI | verified | A filled north star with no roadmap prints `north star active` then `no roadmap` |
| REQ-002 AC-3 Empty roadmap | Test | verified | `tests/north-star.test.mjs` asserts `roadmap: no planned feature` |
| REQ-003 AC-1 Agent confirmation accepted | Hook | verified | `gate-write.mjs` exits 0 under the agent line in a temp repo |
| REQ-003 AC-2 Unconfirmed design blocked | Hook | verified | `gate-write.mjs` exits 2 under the `yes / no` placeholder |
| REQ-003 AC-3 No run mode | Search | verified | `grep` over `.claude/skills` finds only sentinel cleanup lines that delete `plan/.run-mode` |
| REQ-004 AC-1 Template field | File inspection | verified | `templates/adr.template.md:13` holds `**Decided by:**` |
| REQ-004 AC-2 Missing field flagged | CLI | verified | `consistency-check.mjs` exits 1 on an ADR with no `Decided by` line (`tests/checks.test.mjs`) |
| REQ-005 AC-1 Allowed shapes pass | Hook | verified | `merge-guard.mjs` exits 0 for both `gh pr merge` shapes and the REST shape |
| REQ-005 AC-2 Near misses blocked | Hook | verified | Exits 2 for `--rebase`, `--merge`, `&& echo x`, `merge_method=merge`, and `--admin` |
| REQ-005 AC-3 Session branches pass | CLI | verified | `check-pr-into-main.mjs` exits 0 for `ccr-`, `claude/`, and `feat/`, and 1 for `topic/x` |
| REQ-006 AC-1 Skill present | Side effect | verified | Setup installs `.claude/skills/ravintio-north-star/SKILL.md` |
| REQ-006 AC-2 Resume finding | CLI | verified | A roadmap with one planned row prints `roadmap: next feature: 0000002-skeleton` |
| REQ-006 AC-3 Achieved north star | CLI | verified | `status: achieved` prints `north star achieved` |
| REQ-007 AC-1 Conflict stop listed | File inspection | unverified (docs only) | `orchestrator-exception-stops.md:26` lists the north-star conflict stop |
| REQ-007 AC-2 Hard Limits updated | File inspection | unverified (docs only) | `CLAUDE.md` Hard Limits 1, 3, and 4 match the north-star rules |
| REQ-008 AC-1 No live old path | Search | verified | The scan of tracked files finds no old folder path |
| REQ-008 AC-2 Setup works | CLI | verified | A fresh clone runs setup, and `--doctor` prints `Doctor found no problems.` |
| REQ-009 AC-1 Suite passes | CLI | verified | 69 of 69 tests pass in a clean clone and in the working tree |
| REQ-009 AC-2 Baseline wired | CLI | verified | `baseline-command.mjs` prints the glob command and exits 0 |
| REQ-010 AC-1 Setup prose clean | CLI | verified | `prose-check` exits 0 on the generated `plan/feature-structure.md` |
| REQ-010 AC-2 Template comment | File inspection | verified | `templates/product.template.yml:37` names exit 3 |

## Summary

- 20 criteria verified by a run. 5 rest on documentation alone, because they describe agent behaviour in skill text.
- No criterion failed. No program was missing.
