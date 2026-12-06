---
title: "ADR 0030: Raise the park chore PR through the REST API"
summary: "park.mjs lists and creates the chore PR with gh api and a --repo argument. build-log-phase.mjs init makes its folder."
status: "accepted"
component: "ravintio-north-star"
version: "0.15.0"
---
# ADR-0030 - Raise the park chore PR through the REST API

**Skill:** plan
**Feature:** 0000036-park-rest-api
**Component:** ravintio-north-star
**Decided by:** agent
**Date:** 2026-12-06

## Context

`park.mjs` runs `gh pr list` and `gh pr create`, which the host refuses (backlog 0000033). Rule `resume-park` runs `gh pr list` too. No test covers the script. At this run's P0, `build-log-phase.mjs init` crashed, because `plan/current/` did not exist.

## Decision

- `park` and `finish-pr` require `--repo owner/repo`. The script checks it before any git call.
- The list call reads `repos/{repo}/pulls?head={owner}:{chore}&state=all`. The create call posts to `repos/{repo}/pulls` with the API path last.
- `RAVINTIO_GH` names another gh program for tests. The fake gh also logs each call's arguments.
- Tests drive `finish-pr` in a temp repo with a local bare remote.
- Rule `resume-park` and the Park Command name the REST form and `--repo`.
- `build-log-phase.mjs init` creates its folder. The fix ships here because the defect blocks each new run's P0.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Read the repo from the `origin` URL | No new argument | Parses proxy and SSH URL forms | `--repo` matches `ci-wait.mjs` and `post-squash.mjs` |
| Keep `gh pr` and fall back to REST | Works on both hosts | Two code paths to test | The REST form works on every host |
| File the `init` fix as a backlog entry | Keeps this row narrow | Each new run's P0 fails until a later row | The fix is one line with a test |

## Affected Components

| Component | Impact |
|-----------|--------|
| ravintio-north-star | The park script, two orchestrator references, the phase block script, the gh fake, and tests |

## Consequences

**Positive:**
- The park command works on a host that refuses `gh pr`, and tests cover it.

**Negative:**
- The park command takes one more argument.

**Risks:**
- The `head` filter form is wrong. GitHub then refuses a second PR, and the script exits 1.

## Related ADRs

- ADR-0025 - related-to
- ADR-0026 - related-to
- ADR-0029 - related-to

## Supersedes

- None

## Superseded By

- None
