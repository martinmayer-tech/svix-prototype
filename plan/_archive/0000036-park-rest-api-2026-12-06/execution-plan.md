# Execution Plan - ravintio-north-star

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000036-park-rest-api
**Version:** 0.15.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| None | plan | No inbox skill applies |

## Functional Requirements Directory

Each file follows the [Requirement Template](../../ravintio-north-star/templates/requirement.template.md).

| File | Requirement |
|------|------------|
| [req-001-park-rest.md](requirements/req-001-park-rest.md) | List and create the chore PR through the REST API |
| [req-002-park-rules.md](requirements/req-002-park-rules.md) | Name the REST form in the park rules |
| [req-003-init-folder.md](requirements/req-003-init-folder.md) | Make the log folder in `init` |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Reliability | Pack suite regressions | 0 new failures against `baseline-failures.md` | `node --test 'ravintio-north-star/tests/*.test.mjs'` |
| NFR-002 | Isolation | Park tests | No network, and no change outside a temp repo | `tests/park.test.mjs` |

## API Summary

| Call | Path | Use |
|------|------|-----|
| List | `GET repos/{owner}/{repo}/pulls?head={owner}:{chore}&state=all` | Find an existing chore PR |
| Create | `POST repos/{owner}/{repo}/pulls` | Raise the chore PR |

## Data Model Summary

Not applicable. No data changes.

## Component Interactions

```mermaid
flowchart LR
    P[park.mjs finish-pr] -->|list| G[gh api]
    G -->|none| C[chore branch, entry, push] -->|create| G
    G -->|found| M[check out main]
    C --> M
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| REST calls | new `tests/park.test.mjs`, and `tests/gh-fake.mjs` logs arguments | U1-park |
| Park rules | new test in `tests/park.test.mjs` | U2-rules |
| Init folder | new test in `tests/phase-block.test.mjs` | U3-init |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `ravintio-north-star/skills/ravintio-orchestrator/scripts/park.mjs` | c9347aa | U1-park |
| `ravintio-north-star/tests/gh-fake.mjs` | 7a65f0a | U1-park |
| `ravintio-north-star/skills/ravintio-orchestrator/references/orchestrator-session-commands.md` | c9347aa | U2-rules |
| `ravintio-north-star/skills/ravintio-orchestrator/references/orchestrator-resume-detection.md` | c9347aa | U2-rules |
| `ravintio-north-star/scripts/build-log-phase.mjs` | b1e203c | U3-init |
| `docs/decisions-index.md` | b1e203c | U4-docs |
| `docs/architecture-overview.md` | b1e203c | U4-docs |

## Concurrency plan

The run speed is `standard`, so one agent runs the units in order.

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1-park | none | `ravintio-north-star/skills/ravintio-orchestrator/scripts/park.mjs`, `ravintio-north-star/tests/gh-fake.mjs`, `ravintio-north-star/tests/park.test.mjs`, `.claude/skills/` | 1 | Standard speed runs one unit at a time | `tests/park.test.mjs` |
| U2-rules | U1-park | `ravintio-north-star/skills/ravintio-orchestrator/references/orchestrator-session-commands.md`, `ravintio-north-star/skills/ravintio-orchestrator/references/orchestrator-resume-detection.md`, `ravintio-north-star/tests/park.test.mjs`, `.claude/skills/` | 2 | Shares the test file with U1-park | `tests/park.test.mjs` |
| U3-init | U2-rules | `ravintio-north-star/scripts/build-log-phase.mjs`, `ravintio-north-star/tests/phase-block.test.mjs` | 3 | Standard speed runs one unit at a time | none |
| U4-docs | U3-init | `docs/decisions-index.md`, `docs/architecture-overview.md` | 4 | Living docs must describe the finished change | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | The REST `head` filter takes `owner:branch` | Park tries a second PR, and GitHub refuses it |

## Open Questions

None. ADR-0030 settles the choices.
