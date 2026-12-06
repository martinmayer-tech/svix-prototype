---
title: "ADR 0026: Lead with the REST PR form and name the read route in merge-guard"
summary: "Ship shows the REST create form first. The merge-guard message names the Grep tool and a read on its own."
status: "accepted"
component: "ravintio-north-star"
version: "0.12.0"
---
# ADR-0026 - Lead with the REST PR form and name the read route in merge-guard

**Skill:** plan
**Feature:** 0000031-host-command-docs
**Component:** ravintio-north-star
**Decided by:** agent
**Date:** 2026-12-06

## Context

The cloud host refuses `gh pr` commands, yet ship shows `gh pr create` first (backlog 0000025). The `merge-guard` tripwire blocked a search and two heredocs in this north star, and one block cut a log write in half (backlog 0000026).

## Decision

- Ship rule `rm-ship-option1-commands` shows the REST create form first, and `gh pr create` second for hosts that allow it.
- Ship rule `shp-pr-attribution-check` names the PR create call.
- The `merge-guard` message and rule `ob-hook-merge-guard` add two sentences. Use the Grep tool for a search. Run each read on its own, apart from any log write.
- The tripwire stays as it is.
- `park.mjs` keeps its `gh pr` calls for now. Backlog 0000033 covers a REST rewrite with tests.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Narrow the tripwire to skip reads | Fewer blocks | A read pattern is hard to tell from a merge. ADR-0007 chose fail-closed | Weakens the guard |
| Drop `gh pr create` from ship | One form only | A host that allows `gh pr` loses its plain form | Keeps both, REST first |
| Rewrite `park.mjs` here | Closes the gap now | Needs a bare remote and fake `gh` tests | Too large for this row |

## Affected Components

| Component | Impact |
|-----------|--------|
| ravintio-north-star | Ship text, the `merge-guard` message, and the hook standard |

## Consequences

**Positive:**
- Ship works on this host at the first try.
- A block message names a route for searches and reads.

**Negative:**
- `park.mjs` still fails on this host until 0000033 ships.

**Risks:**
- A message edit changes the hook. The full allow and block lists run in the suite.

## Related ADRs

- ADR-0007 - related-to
- ADR-0018 - related-to

## Supersedes

- None

## Superseded By

- None
