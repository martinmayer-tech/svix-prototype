---
title: "ADR 0007: The agent squash-merges its own PR"
summary: "Ship raises the PR, waits for green CI, and squash-merges after a clean P3. `merge-guard` allows two exact command shapes."
status: "accepted"
component: "ravintio-north-star"
version: "0.1.0"
---
# ADR-0007 - The agent squash-merges its own PR

**Skill:** plan
**Feature:** 0000001-ravintio-north-star
**Component:** ravintio-north-star
**Decided by:** agent
**Date:** 2026-12-05

## Context

Zero blocks every agent merge. The human allows agent merges into `main` for prototype repos. The host refuses `gh pr` and GraphQL, so the REST shape must work too.

## Decision

Ship raises the PR, waits for green CI, and squash-merges after a clean P3. `merge-guard` allows two exact command shapes.

- `merge-guard` allows the whole command only when it matches one of two anchored patterns:
- `gh pr merge {n} --squash`, with optional `--delete-branch`.
- `gh api -X PUT repos/{owner}/{repo}/pulls/{n}/merge -f merge_method=squash`.
- Any chaining, piping, redirect, or substitution character blocks the command.
- If no check run starts within 10 minutes, ship stops with `Blocked:`.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Allow any squash merge text | Easy to write | Chained commands could hide other actions | Too loose |
| Merge through a CI bot | No agent merge | Needs secrets and setup in each repo | Heavy for prototypes |

## Affected Components

| Component | Impact |
|-----------|--------|
| ravintio-north-star | Ship raises the PR, waits for green CI, and squash-merges after a clean P3. `merge-guard` allows two exact command shapes. |

## Consequences

**Positive:**
- Features land without a human.

**Negative:**
- Agent merges put unreviewed code on `main`.

**Risks:**
- A crafted command slips through. Tests cover near misses.

## Related ADRs

- ADR-0008 - related-to

## Supersedes

- None

## Superseded By

- None
