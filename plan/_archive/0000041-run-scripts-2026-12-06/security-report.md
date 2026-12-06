# Security Report - ravintio-north-star

**Skill:** validate-and-accept
**Feature:** 0000041-run-scripts
**Version:** 0.17.0

> The review is advisory and makes no code changes.

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** ravintio-north-star
**Review Scope:** code review of the diff against `origin/main`

The change adds two scripts that write local files in `plan/` and run pack scripts. No finding.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| None | - | - | - | No finding. | - | - |

## Areas checked

- Injection points: both scripts pass child processes an argument array with no shell. A feature id must match `^\d{7}-[a-z0-9-]+$`, so it holds no path step.
- Path writes: both scripts refuse a symlink at `plan/`, `plan/current/`, the roadmap, the archive, and each sentinel. The archive copy refuses a symlink inside the run.
- Data loss: `run-archive.mjs` compares the copied file list with the source before it removes `plan/current/`.
- Git: neither script runs a git write.
- Credential handling: none.
- Dependency risk: none. Node built-ins only.

## Risk register cross-check

| Risk | Status |
|------|--------|
| R-001 the archive deletes `plan/current/` after a partial copy | mitigated: the file lists must match before the delete |
| R-002 a symlink sends a write outside the repo | mitigated: both scripts refuse symlinks |
| R-003 a roadmap edit breaks the row match | mitigated: the script refuses with no change |
