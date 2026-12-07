---
title: "Discovery - 0000001-core-api-skeleton"
summary: "Raw discovery-pass findings: what the orchestrator knew before the self-check began."
---
# Discovery - 0000001-core-api-skeleton

> Created at the start of discovery (P0), before the first self-check answer, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the audit trail in `build-log.md`.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `greenfield` |
| Detection signal | `src/ holds only README.md, and plan/_archive/ does not exist` |
| Git pre-flight | `Branch ccr-fecc8ded-5vh61h on origin/main a9e83d1 plus the north star, roadmap, and two ADRs.` |
| Skills inbox | `empty` |
| Track | `standard` |

## Mode Findings

### Greenfield

- Repo instructions: None.
- Version baseline: `0.1.0` from `product.yml`.
- Backlog: empty.
- Baseline: no suite yet. `baselineCommand` is `"true"`.
- Runtime: Node.js 22.23 runs TypeScript files with no build step. npm reaches the registry.
- Docker runs in this container. The Svix server, Postgres, and Kafka images pull and start.
- Playwright 1.63.0 and Chromium come preinstalled. This session has no Playwright MCP server.
