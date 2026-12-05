# Security Report - ravintio-north-star

**Skill:** validate-and-accept
**Feature:** 0000011-ship-step-order
**Version:** 0.3.0

> The review is advisory and makes no code changes.

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** ravintio-north-star
**Review Scope:** code review of the diff against `origin/main`

The change reorders skill steps and changes one output string in `workflow-metrics.mjs`. It adds one read-only REST call to the loop text. No critical or high finding.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | low | config | ravintio-north-star | `skills/ravintio-north-star/SKILL.md` Step 5 item 8 reads CI runs by head SHA. The call uses the host token with read scope only. | None. The call is read-only. | accepted |
| S-002 | low | config | ravintio-north-star | `scripts/workflow-metrics.mjs:205` prints `not measured` while the CI value still counts as 0. A reader could miss a slow CI run at ship. | The post-merge marker records the real time. ADR-0015 states the trade-off. | accepted |

## Areas checked

- Injection points: none. The metrics script reads fixed file names in a given folder.
- Credential handling: none. No token or key appears in the diff.
- Path traversal: unchanged. The folder argument comes from the agent.
- Dependency risk: none. No new dependency.
- Data exposure: none.

## Risk register cross-check

| Risk | Status |
|------|--------|
| R-001 stale step numbers | mitigated: the P3 grep finds none |
| R-002 this run ships under the new text | mitigated: `.claude/skills/` refreshed, and P4 rereads the ship skill |
| R-003 `not measured` read as a pass | accepted |
