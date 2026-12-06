# Security Report - ravintio-north-star

**Skill:** validate-and-accept
**Feature:** 0000030-post-squash-script
**Version:** 0.11.0

> The review is advisory and makes no code changes.

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** ravintio-north-star
**Review Scope:** code review of the diff against `origin/main`

The change adds two scripts that call `gh api` and write three plan files. No critical or high finding.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | low | Configuration | ravintio-north-star | `RAVINTIO_GH` lets the caller name the program the scripts run | Keep it as a test seam. A caller who sets it already runs code in the session | accepted |

## Areas checked

- Injection points: each script calls `gh` through `execFileSync` with an argument array, never a shell. The PR number, commit, repo, and feature id must match strict patterns first.
- Path traversal: the feature id pattern allows no slash or dot, so the archive and changelog lookups stay under `plan/`. A test covers `../evil`.
- Credential handling: the scripts print no token. `gh` keeps its own credentials.
- Dependency risk: none.
- Data exposure: the scripts print the PR number, times, and the run id only.

## Risk register cross-check

| Risk | Status |
|------|--------|
| R-001 a partial write | mitigated: all reads and checks run first, and `build-log-close.mjs` runs before any other write. A test checks that each refusal changes no file |
| R-002 an argument reaches a shell | mitigated: argument arrays and strict patterns |
| R-003 the command trips `merge-guard` | mitigated: neither command line names a guarded word. The live reads ran with no block |
