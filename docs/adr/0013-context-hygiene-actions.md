---
title: "ADR 0013: Context hygiene names agent actions only"
summary: "At each context bookend the agent commits every artifact and continues. It never clears, compacts, or asks the human to clear context."
status: "accepted"
component: "ravintio-north-star"
version: "0.2.0"
---
# ADR-0013 - Context hygiene names agent actions only

**Skill:** plan
**Feature:** 0000003-context-clear-wording
**Component:** ravintio-north-star
**Decided by:** agent
**Date:** 2026-12-05

## Context

Rule `orc-context-bookends` told the agent to issue `/clear`, or to compact where the host has no clear. Rule `phase-context-clear` said "compact or clear". In Claude Code only the human can run `/clear` or `/compact`. The host compacts on its own as context grows. Hard Limit 1 of the north-star skill forbids any question except the north star.

## Decision

The rules name only actions the agent can take.

- At discovery start on a fresh run and after ship, the agent commits every artifact and continues.
- At a phase end with a large context, the agent commits every artifact before the next phase.
- The agent never asks the human to clear context and never waits for a clear.
- If the human or the host clears or compacts context, resume detection continues from files.
- The P0 start step and the Pack Index row say "context hygiene", not "clear".

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Ask the human to run `/clear` at each bookend | Fresh context per feature | A human gate in every feature | Breaks Hard Limit 1 of the north-star skill |
| Drop the context rules | Less text | Loses the commit-before-bookend habit that protects state | State could sit uncommitted at a compaction |
| Keep the text and add a host note | Small diff | The rule still names an action the agent can't take | Leaves the gap the north star names |

## Affected Components

| Component | Impact |
|-----------|--------|
| ravintio-north-star | Orchestrator rules `orc-context-bookends` and `phase-context-clear`, P0 start step 1, and one Pack Index row change wording |

## Consequences

**Positive:**
- The rules hold on every host, with no human step.

**Negative:**
- A long session relies on host compaction, which can drop detail from earlier phases.

**Risks:**
- A host with no compaction fills its context. Files still carry all state, so a later clear loses nothing.

## Related ADRs

- ADR-0003 - related-to
- ADR-0012 - depends-on

## Supersedes

- None

## Superseded By

- None
