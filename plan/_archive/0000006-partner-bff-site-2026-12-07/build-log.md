---
title: "Build Log - 0000006-partner-bff-site"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000006-partner-bff-site

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000006-partner-bff-site` |
| Pipeline start | `2026-12-07T21:21:35Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `standard` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-07T21:21:35Z` |
| End | `2026-12-07T21:23:29Z` |
| Wall clock | `1` |
| Wall clock (s) | `114` |
| Model tier | primary |
| Skills loaded | ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Baseline: 42 tests, 0 failures in a clean clone (2026-12-07T21:22:51Z)
- Adoption mode: standard iterative. Signal: plan/_archive/ holds five runs (2026-12-07T21:23:28Z)
- Version: 0.6.0 to 0.7.0, a minor bump (2026-12-07T21:23:28Z)
- Probe: the receiver list holds the full envelope with occurredAt, and core-api answers 404 for an unknown product (2026-12-07T21:23:28Z)
- Self-check: expected behaviour, acceptance check AC-1 to AC-5, and a minor bump to 0.7.0. [source: agent] (2026-12-07T21:23:28Z)
- Design confirmed: agent (2026-12-07T21:23:29Z)
- Run speed: standard (2026-12-07T21:23:29Z)
- Complete: P0 (2026-12-07T21:23:29Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2026-12-07T21:23:29Z` |
| End | `2026-12-07T21:24:19Z` |
| Wall clock | `0` |
| Wall clock (s) | `50` |
| Model tier | primary |
| Skills loaded | ravintio-plan |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Consistency: clean. ADR-0008 proposed, with four requirements and five units (2026-12-07T21:24:18Z)
- Complete: P1 (2026-12-07T21:24:19Z)

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2026-12-07T21:24:19Z` |
| End | `2026-12-07T21:31:11Z` |
| Wall clock | `6` |
| Wall clock (s) | `412` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- RED: U1-bff (2026-12-07T21:24:49Z)
- GREEN: U1-bff (2026-12-07T21:25:20Z)
- Done: U1-bff (code, inline, none, 2026-12-07T21:25:21Z)
- RED: U2-mirror (2026-12-07T21:25:39Z)
- GREEN: U2-mirror (2026-12-07T21:25:56Z)
- Done: U2-mirror (code, inline, none, 2026-12-07T21:25:58Z)
- RED: U3-site (2026-12-07T21:26:20Z)
- GREEN: U3-site (2026-12-07T21:27:02Z)
- Done: U3-site (code, inline, none, 2026-12-07T21:27:03Z)
- RED: U4-e2e (2026-12-07T21:27:32Z)
- Self-correction: axe refuses pages from browser.newPage(), so the test opens one context per partner (2026-12-07T21:30:22Z)
- GREEN: U4-e2e (2026-12-07T21:30:22Z)
- Done: U4-e2e (code, inline, none, 2026-12-07T21:30:23Z)
- RED: U5-docs (docs, 2026-12-07T21:31:08Z)
- GREEN: U5-docs (docs, 2026-12-07T21:31:09Z)
- Done: U5-docs (docs, inline, none, 2026-12-07T21:31:11Z)
- Complete: P2 (2026-12-07T21:31:11Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2026-12-07T21:31:11Z` |
| End | `2026-12-07T21:33:44Z` |
| Wall clock | `2` |
| Wall clock (s) | `153` |
| Model tier | primary |
| Skills loaded | ravintio-validate-and-accept |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Checks: clean-clone typecheck and npm test 54 pass, baseline check, consistency, docs, ship docs, backlog, archetype, PR route, prose, and workflow YAML all pass (2026-12-07T21:33:44Z)
- Live: both stack tests and 3 browser tests pass. Two partner sites followed one product through their filters. BFF traces join receiver and core-api traces (2026-12-07T21:33:44Z)
- Complete: P3 (2026-12-07T21:33:44Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2026-12-07T21:33:58Z` |
| End | `2026-12-07T21:37:02Z` |
| Wall clock | `3` |
| Wall clock (s) | `184` |
| Model tier | primary |
| Skills loaded | ravintio-ship |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Self-corrections: 2. Reverted ADR counter, and axe needs a browser context (2026-12-07T21:33:59Z)
- Complete: P4 (2026-12-07T21:33:59Z)

- P4 closed: 2026-12-07T21:37:02Z
---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `15` |
| Total wall clock (s) | `927` |
| Total agents spawned | `0` |
| Total MCP calls | `0` |
| Phases using parallelism | `0` |
| Primary tier agent calls | `0` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `2` |
| Phases skipped | `none` |
- CI duration: 144s (run 47924376511, 2026-12-07T21:37:25Z)
- Merged: PR #34 (2026-12-07T21:37:02Z)
