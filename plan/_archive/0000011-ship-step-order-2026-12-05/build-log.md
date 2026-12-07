---
title: "Build Log - 0000011-ship-step-order"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000011-ship-step-order

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000011-ship-step-order` |
| Pipeline start | `2026-12-05T23:45:05Z` |
| Tool | `claude-code` |
| Primary model | `primary tier (model id withheld from the repo by host policy)` |
| Cheaper model | `cheaper tier (model id withheld from the repo by host policy)` |
| Run speed | `standard` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-05T23:45:05Z` |
| End | `2026-12-05T23:45:54Z` |
| Wall clock | `0` |
| Model tier | primary |
| Skills loaded | ravintio-north-star, ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `Branch ccr-fecc8ded-5vh61h, set by the host session. The host allows pushes to that branch only.` |

- Track: light. The row changes the step order in one skill and one script. (2026-12-05T23:45:05Z)
- Context hygiene: every artifact of the north-star update is in git. The run continues. (2026-12-05T23:45:05Z)
- Baseline: 84 tests, 84 pass, 0 fail, in a clean clone. The agent wrote the baseline file by hand (backlog 0000005).
- Adoption mode: standard iterative. Signal: plan/_archive/ holds two runs.
- Version: 0.2.0 to 0.3.0, a minor bump.
- Backlog 0000004 and 0000006: pulled in. They are this row. (2026-12-05T23:45:05Z)
- Backlog 0000002, 0000005, 0000007, 0000008, 0000009, 0000010: left for later rows. (2026-12-05T23:45:05Z)
- Light self-check: expected behaviour, acceptance check AC-1 to AC-3, and a minor bump to 0.3.0. [source: agent] (2026-12-05T23:45:54Z)
- Design confirmed: agent (2026-12-05T23:45:54Z)
- Run speed: standard (2026-12-05T23:45:54Z)
- Complete: P0 (2026-12-05T23:45:54Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2026-12-05T23:46:00Z` |
| End | `2026-12-05T23:47:03Z` |
| Wall clock | `1` |
| Model tier | primary |
| Skills loaded | ravintio-plan |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Artifacts: story map, REQ-001, REQ-002, scope, risk register, glossary, execution plan, ADR-0015. (2026-12-05T23:47:03Z)
- Consistency check: clean (2026-12-05T23:47:03Z)
- Complete: P1 (2026-12-05T23:47:03Z)

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2026-12-05T23:47:13Z` |
| End | `2026-12-05T23:48:41Z` |
| Wall clock | `1` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `U1-ship and U2-metrics run inline as content and code units.` |
- RED: U1-ship (2026-12-05T23:47:29Z)
- RED: U2-metrics (2026-12-05T23:47:29Z)
- GREEN: U1-ship (2026-12-05T23:48:06Z)
- Done: U1-ship (content, inline, none, 2026-12-05T23:48:06Z)
- Decision: Step 4 takes the version from design.md under the explicit policy. product-version.mjs only reads product.yml there. [source: agent] (2026-12-05T23:48:06Z)
- GREEN: U2-metrics (2026-12-05T23:48:20Z)
- Done: U2-metrics (code, inline, none, 2026-12-05T23:48:20Z)
- Tests run: REQ-001, REQ-002: ravintio-north-star/tests/ship-order.test.mjs (2026-12-05T23:48:20Z)
- Docs: component.yml at 0.3.0 with the ship order. architecture-overview.md gains the ship order and post-merge commit. (2026-12-05T23:48:30Z)
- Tests run: full suite: 91 passed, 0 failed (2026-12-05T23:48:41Z)
- Complete: P2 (2026-12-05T23:48:41Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2026-12-05T23:48:57Z` |
| End | `2026-12-05T23:49:28Z` |
| Wall clock | `0` |
| Model tier | primary |
| Skills loaded | ravintio-validate-and-accept |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Rework: REQ-002: the REST runs call returns two runs per head, the PR run and the close run. Step 5 now names the earliest run. (2026-12-05T23:48:57Z)
- Checks: tests 91 of 91, consistency, docs, prose, backlog, archetype gates, check-pr-into-main. All exit 0. (2026-12-05T23:49:28Z)
- Security: no critical or high finding. (2026-12-05T23:49:28Z)
- Accepted: agent (2026-12-05T23:49:28Z)
- Complete: P3 (2026-12-05T23:49:28Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2026-12-05T23:49:41Z` |
| End | `2026-12-05T23:49:53Z` |
| Wall clock | `0` |
| Model tier | primary |
| Skills loaded | ravintio-ship |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Self-corrections: 1 REST run choice fix in P3, 1 prose block in P0, and 1 consistency finding in P1. The agent fixed each one and ran it again. (2026-12-05T23:49:53Z)
- Complete: P4 (2026-12-05T23:49:53Z)

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `4` |
| Total agents spawned | `0` |
| Total MCP calls | `0` |
| Phases using parallelism | `0` |
| Primary tier agent calls | `0` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `3` |
| Phases skipped | `none` |
- Step 4: version-files set 0.3.0 wrote product.yml with no gate-write block, under the new order. (2026-12-05T23:50:02Z)
- CI duration: 9s (run 47584584495, 2026-12-05T23:51:43Z)
- Merged: PR #6 (2026-12-05T23:51:43Z)
