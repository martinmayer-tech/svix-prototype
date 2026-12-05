---
title: "Risk Register - ravintio-north-star"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.1.0"
---
# Risk Register - ravintio-north-star

**Skill:** [plan](../../ravintio-zero/skills/ravintio-plan/SKILL.md)
**Feature:** 0000001-ravintio-north-star
**Version:** 0.1.0
**Overall Risk Level:** medium

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | security | The agent merges unreviewed code into `main` | high | low | P3 and CI must pass first. ADRs record each choice. The human can review at any time. | accepted |
| R-002 | security | A crafted command slips past the `merge-guard` allowlist | low | medium | Anchored full-command patterns. No chaining or redirects allowed. Tests cover near misses. | open |
| R-003 | technical | The folder move misses a path reference | medium | high | A scan for `ravintio-zero` in P3, plus `--doctor` and `hook-check` after setup. | open |
| R-004 | operational | The loop drifts from the human's intent | medium | medium | The roadmap lands first and stays current. A north-star conflict stops the loop. | open |
| R-005 | operational | Context grows over many features in one session | medium | medium | Each feature archives its work. Resume detection restarts the loop from files. | open |
| R-006 | technical | The installed hooks in `.claude/` still point at the old folder mid-run | high | medium | Re-run setup at once after the move, in the same unit. | open |
| R-007 | operational | The bootstrap PR can't merge under the old Zero rule | medium | low | The new rule lands in this run. Ship applies the installed rule and logs it. | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-001 | GitHub Actions runs `ravintio.yml` on PRs into `main` | Green CI never arrives. Ship stops with `Blocked:` after 10 minutes. | open |
| A-002 | The host's GitHub token can merge PRs | The first merge stops the loop with `Blocked:`. | open |
| A-003 | The host lets the session force-push its own branch with a lease | The branch reset fails. Ship then cuts a new `claude/` branch. | open |
