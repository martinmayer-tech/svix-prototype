---
title: "ADR 0034: Park dry run"
summary: "park and finish-pr take --dry-run, which makes the live list call, prints each planned step, and writes nothing."
status: "accepted"
component: "ravintio-north-star"
version: "0.18.0"
---
# ADR-0034 - Park dry run

**Skill:** plan
**Feature:** 0000042-park-dry-run
**Component:** ravintio-north-star
**Decided by:** agent
**Date:** 2026-12-06

## Context

The 0000036 run checked the park create call against a fake gh only, because a live park raises a real chore PR (backlog 0000039).

## Decision

- `park` and `finish-pr` take `--dry-run`, a flag with no value.
- The dry run runs every check and the live list call. It never runs a git write, a fetch, or a POST.
- It reads the remote chore branch with `git ls-remote` instead of a fetch.
- It prints each planned step on a line that starts `dry run:`, from the same values the live path uses.
- The Park Command runs the dry run before a live park.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Raise a real chore PR in P3, then close it | Checks the create call itself | Leaves a closed PR and a branch on the repo each run | The dry run checks the call shape with no trace |
| A separate preview script | Leaves `park.mjs` as it is | Two copies of the call shapes drift | One script builds both paths |
| Skip the list call in a dry run | No network | Checks nothing live | The list call is read only |

## Affected Components

| Component | Impact |
|-----------|--------|
| ravintio-north-star | `park.mjs`, its test, and the Park Command |

## Consequences

**Positive:**
- A run can check the park flow live with no PR raised.

**Negative:**
- The create call still has no live run. The dry run prints its fields only.

**Risks:**
- A dry run path that writes. The test compares refs, branch, tree, and remote.

## Related ADRs

- ADR-0030 - related-to

## Supersedes

- None

## Superseded By

- None
