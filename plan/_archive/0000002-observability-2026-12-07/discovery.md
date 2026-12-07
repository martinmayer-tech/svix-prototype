---
title: "Discovery - 0000002-observability"
summary: "Raw discovery-pass findings: what the orchestrator knew before the self-check began."
---
# Discovery - 0000002-observability

> Created at the start of discovery (P0), before the first self-check answer, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the audit trail in `build-log.md`.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/ holds one run` |
| Git pre-flight | `Branch ccr-fecc8ded-5vh61h on origin/main f41b853 plus the PR 29 records.` |
| Skills inbox | `empty` |
| Track | `standard` |

## Mode Findings

### Standard iterative

- Repo instructions: None.
- Version baseline: `0.2.0` from `product.yml`.
- Backlog: empty.
- Baseline: 5 tests, 0 failures. The clean clone needs `npm ci` before `npm test`.

## Pack findings that bear on this run

- OpenObserve ran in Docker here. It took OTLP traces, logs, and metrics over HTTP, and used about 207 MiB of memory.
- OpenObserve refuses a weak root password. It needs a lower-case letter, a capital, a digit, and a symbol.
- Jaeger is smaller at 180 MB, but it stores traces only.
- The OTel Collector image is 529 MB.
- The Docker daemon stopped once between runs. The agent started it again in the background.
