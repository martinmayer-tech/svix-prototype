---
title: "Discovery - 0000003-context-clear-wording"
summary: "Raw discovery-pass findings: what the orchestrator knew before the self-check began."
---
# Discovery - 0000003-context-clear-wording

> Created at the start of discovery (P0), before the first self-check answer, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the audit trail in `build-log.md`.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/ holds 0000001-ravintio-north-star-2026-12-05` |
| Git pre-flight | `Branch ccr-fecc8ded-5vh61h, clean, HEAD 0d3c0b7. Based on origin/main f7adbcd (PR 2 merged). The host allows pushes to this branch only.` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard iterative

- Repo instructions (`ravintio-overrides/instructions/`): None. The folder does not exist.
- Version baseline: `0.1.0` from `product.yml`. `docs/about.md` does not exist.
- Backlog: one entry, 0000002, left for a later row.
- Baseline: 83 tests, 0 failures.

## Pack findings that bear on this run

- `orchestrator-context-hygiene.md` rule `orc-context-bookends` tells the agent to issue `/clear`. In Claude Code, `/clear` is a client command that only the human can run.
- The same rule says "compact instead". The agent can't start a compaction either. The host compacts on its own as context grows.
- `orchestrator-phase-invocation.md` rule `phase-context-clear` says "compact or clear before the next phase", with the same gap.
- `orchestrator-p0-start-actions.md` step 1 and the orchestrator Pack Index name the procedure as a clear.
- No rule asks the human to clear context, and the north-star skill's Hard Limit 1 forbids any question except the north star.
- `.claude/skills/` is a local copy that setup writes from `ravintio-north-star/skills/`. Git ignores `.claude/`.
