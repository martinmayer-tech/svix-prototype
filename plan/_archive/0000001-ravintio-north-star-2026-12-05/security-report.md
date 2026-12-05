# Security Report - ravintio-north-star

**Skill:** validate-and-accept
**Feature:** 0000001-ravintio-north-star
**Version:** 0.1.0

> The review is advisory and makes no code changes.

## Summary

**Overall Risk Assessment:** medium
**Components Reviewed:** ravintio-north-star
**Review Scope:** code review, dependency audit, threat model

No critical or high finding. The main risk is the design choice itself: the agent merges into `main`. The human accepted that risk for prototype repos (R-001).

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | medium | auth | ravintio-north-star | `hooks/enforcement/merge-guard.mjs:65` checks the command shape only. It can't tell whether P3 passed, CI is green, or the PR is the agent's own. The ship skill holds those conditions as instructions. | Keep the GitHub ruleset on `main` with `squash-before-main` as a required check, so a red PR can't merge. See `docs/main-ruleset.md`. | accepted |
| S-002 | low | auth | ravintio-north-star | The REST shape at `merge-guard.mjs:36` accepts any owner and repo. The agent could merge a PR in another repo the token reaches. | Scope the host's GitHub token to the prototype repos. | accepted |
| S-003 | low | injection | ravintio-north-star | `merge-guard.mjs:66` trims only spaces and tabs, and the shape regexes have no `m` flag. A trailing newline, `;`, `&&`, `|`, `>`, `$(`, or a backtick fails the anchored match. Tests cover each case. | None. | mitigated |
| S-004 | low | config | ravintio-north-star | `scripts/check-pr-into-main.mjs:39` passes any `ccr-` or `claude/` head with many commits. A human could name a branch that way to skip the one-commit rule. | The squash-only ruleset on `main` still folds it into one commit. | accepted |
| S-005 | low | config | ravintio-north-star | The branch reset with `--force-with-lease` in `skills/ravintio-north-star/SKILL.md` Step 5 is an instruction, not a hook. A wrong branch name could rewrite another branch. | The lease refuses a branch that moved. The host allows pushes to one branch only. | accepted |
| S-008 | low | config | ravintio-north-star | `scripts/check-attribution.mjs` drops the exact host footer on a `claude/` or `ccr-` head (ADR-0011). A local branch named `ccr-x` gets the same caveat. | Name local branches `feat/` or `hotfix/`, as `CLAUDE.md` requires. | accepted |
| S-006 | informational | injection | ravintio-north-star | `scripts/resume-detect.mjs` prints a roadmap id only after `^\d{7}-[a-z0-9]+(-[a-z0-9]+)*$` matches. Repo text never reaches the output. | None. | mitigated |
| S-007 | informational | auth | ravintio-north-star | `hooks/enforcement/design-confirmation.mjs:12` trusts a text line. The agent writes that line itself by design (ADR-0004). | None. The guard keeps the design-before-code order, not authority. | accepted |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none | - | none | - | none. The pack uses Node 22 built-ins only. |

## Threat Model

| Threat | Attack Vector | Affected Component | Likelihood | Impact | Existing Mitigation | Gap |
|--------|--------------|-------------------|------------|--------|--------------------|----|
| Unreviewed code lands on `main` | Agent merge after a weak P3 | ravintio-north-star | high | low | P3 checks, green CI, ADR trail, squash-only ruleset | The human reviews after the merge, not before |
| A crafted command slips past `merge-guard` | Chained or substituted text around an allowed shape | ravintio-north-star | low | medium | Anchored full-command match, near-miss tests in `tests/merge-guard.test.mjs` | None found |
| Prompt text in repo files steers the loop | A roadmap row or backlog entry holds instructions | ravintio-north-star | low | medium | Skills treat repo text as data. resume-detect prints only checked ids. | Instruction-level only |

## Recommendations

1. Set `squash-before-main` as a required status check on `main` before the first agent merge (S-001).
2. Scope the GitHub token to the prototype repos (S-002).

## Risk register cross-check

| Risk | Status in code |
|------|----------------|
| R-001 agent merges unreviewed code | accepted, see S-001 |
| R-002 crafted command | mitigated by `merge-guard.mjs` and `tests/merge-guard.test.mjs` |
| R-003 missed path reference | mitigated: `tests/housekeeping.test.mjs` scan finds none |
| R-006 installed hooks point at the old folder | mitigated: setup re-run, `--doctor` clean |
| CI attribution step | `HEAD_REF` reaches the script through an environment variable, so the branch name never enters the shell text. |
| R-004, R-005, R-007 | open: operational, checked in later runs |
