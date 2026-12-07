# Security Report - ravintio-north-star

**Skill:** validate-and-accept
**Feature:** 0000036-park-rest-api
**Version:** 0.15.0

> The review is advisory and makes no code changes.

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** ravintio-north-star
**Review Scope:** code review of the diff against `origin/main`

The change swaps two PR calls for `gh api` calls, adds a checked `--repo` argument, and makes `init` create its folder. No finding.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| None | - | - | - | No finding. | - | - |

## Areas checked

- Injection points: every call passes an argument array and never a shell. The `head` filter value is URL-encoded.
- Input checks: `--repo` must match `owner/repo` in a fixed character set, with no leading dot or hyphen and no `..`. The existing branch, path, and symlink checks stay.
- Credential handling: none. The gh program holds its own token.
- Dependency risk: none. Node built-ins only.
- Test isolation: each park test runs in its own temp repo with a local bare remote.

## Risk register cross-check

| Risk | Status |
|------|--------|
| R-001 a park test changes git state outside its temp repo | mitigated: each test uses its own temp repo and bare remote |
| R-002 a crafted `--repo` reaches another path | mitigated: the pattern check, and a test with four bad values |
| R-003 the `head` filter form is wrong | closed: a live read returned the right PRs for the encoded form |
