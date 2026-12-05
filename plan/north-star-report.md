---
title: "North Star Report"
summary: "What the agent built towards the north star, and what remains open."
---
# North Star Report

**Achieved:** 2026-12-05T22:22:28Z
**North star:** `plan/north-star.md`

## Summary

The context hygiene rules now name only actions the agent can take. At each context bookend the agent commits every artifact and continues. It never asks the human to clear context. A pack test guards the wording.

## Shipped features

| Order | Feature id | Title | PR | Version |
|-------|-----------|-------|----|---------|
| 1 | 0000003-context-clear-wording | Context-clear wording | [#3](https://github.com/martinmayer-tech/svix-prototype/pull/3) | 0.2.0 |

## Decisions

| ADR | Title | Decided by |
|-----|-------|-----------|
| ADR-0012 | One-feature roadmap for the context-clear wording | agent |
| ADR-0013 | Context hygiene names agent actions only | agent |

## Stops

None.

## Open items

- 0000002: reset a session branch that CI deleted. The CI cleanup job deleted the branch again after PR 3.
- 0000004: ship sets the version after it archives the design, so `gate-write` blocks the version bump.
- 0000005: the baseline recorder can't read the pack's own node:test output.
- 0000006: ship writes records after the PR, and the CI marker step can't run on this host.
- 0000007: P2 doesn't run the docs ship check.
- 0000008: stale `src/ravintio-north-star/` paths and no local skill refresh after a pack edit.
- 0000009: the PR guard blocks a PR create command whose text names the squash command.
- 0000010: `plan/.run-speed` shows as an untracked file during a run.
