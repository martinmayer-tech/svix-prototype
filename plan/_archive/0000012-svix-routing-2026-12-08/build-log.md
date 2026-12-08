---
title: "Build Log - 0000012-svix-routing"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000012-svix-routing

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000012-svix-routing` |
| Pipeline start | `2026-12-07T23:55:40Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `standard` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-07T23:55:40Z` |
| End | `2026-12-07T23:59:38Z` |
| Wall clock | `3` |
| Wall clock (s) | `238` |
| Model tier | primary |
| Skills loaded | ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Baseline: 80 tests, 0 failures in a clean clone (2026-12-07T23:59:38Z)
- Adoption mode: standard iterative. Signal: plan/_archive/ holds eleven runs (2026-12-07T23:59:38Z)
- Version: 0.12.0 to 0.13.0, a minor bump (2026-12-07T23:59:38Z)
- Probe: schemas do not gate payloads, filters and channels route, eventId is unique, delete archives a type, and the OSS server has no tags (2026-12-07T23:59:38Z)
- Self-check: expected behaviour, acceptance check AC-1 to AC-5, and a minor bump to 0.13.0. [source: agent] (2026-12-07T23:59:38Z)
- Design confirmed: agent (2026-12-07T23:59:38Z)
- Run speed: standard (2026-12-07T23:59:38Z)
- Complete: P0 (2026-12-07T23:59:38Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2026-12-07T23:59:45Z` |
| End | `2026-12-08T00:00:24Z` |
| Wall clock | `0` |
| Wall clock (s) | `39` |
| Model tier | primary |
| Skills loaded | ravintio-plan |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Consistency: clean, prose: ok (2026-12-08T00:00:24Z)
- Complete: P1 (2026-12-08T00:00:24Z)

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2026-12-08T00:00:24Z` |
| End | `2026-12-08T00:03:00Z` |
| Wall clock | `2` |
| Wall clock (s) | `156` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- RED: U1-routing (2026-12-08T00:00:24Z)
- GREEN: U1-routing (2026-12-08T00:01:30Z)
- Done: U1-routing (code, inline, none, 2026-12-08T00:01:31Z)
- RED: U2-knowledge (2026-12-08T00:01:32Z)
- GREEN: U2-knowledge (2026-12-08T00:02:59Z)
- Deviation: the experiments prove a missing delivery against an unfiltered control endpoint, not a sentinel message. ADR-0015, the design, and the risk register now say so (2026-12-08T00:02:59Z)
- Done: U2-knowledge (docs, inline, none, 2026-12-08T00:03:00Z)
- Complete: P2 (2026-12-08T00:03:00Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2026-12-08T00:03:01Z` |
| End | `2026-12-08T00:17:35Z` |
| Wall clock | `14` |
| Wall clock (s) | `874` |
| Model tier | primary |
| Skills loaded | ravintio-validate-and-accept |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Checks: 80 of 80 tests pass in a clean clone. Baseline, consistency, docs, ship docs, prose, and backlog checks clean (2026-12-08T00:17:35Z)
- Live: 51 experiments, 3 stack tests, and 4 browser tests pass, after a Docker daemon restart (2026-12-08T00:17:35Z)
- Complete: P3 (2026-12-08T00:17:35Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2026-12-08T00:17:35Z` |
| End | `2026-12-08T00:22:43Z` |
| Wall clock | `5` |
| Wall clock (s) | `308` |
| Model tier | primary |
| Skills loaded | ravintio-ship |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Self-corrections: 1 (2026-12-08T00:17:50Z)
- Complete: P4 (2026-12-08T00:17:50Z)

- P4 closed: 2026-12-08T00:22:43Z
---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `27` |
| Total wall clock (s) | `1623` |
| Total agents spawned | `0` |
| Total MCP calls | `0` |
| Phases using parallelism | `0` |
| Primary tier agent calls | `0` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `1` |
| Phases skipped | `none` |
- CI duration: 258s (run 47952461256, 2026-12-08T00:22:59Z)
- Merged: PR #41 (2026-12-08T00:22:43Z)
