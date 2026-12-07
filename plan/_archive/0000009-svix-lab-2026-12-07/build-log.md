---
title: "Build Log - 0000009-svix-lab"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000009-svix-lab

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000009-svix-lab` |
| Pipeline start | `2026-12-07T23:06:25Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `standard` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-07T23:06:25Z` |
| End | `2026-12-07T23:09:10Z` |
| Wall clock | `2` |
| Wall clock (s) | `165` |
| Model tier | primary |
| Skills loaded | ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Baseline: 71 tests, 0 failures in a clean clone (2026-12-07T23:09:03Z)
- Adoption mode: standard iterative. Signal: plan/_archive/ holds eight runs (2026-12-07T23:09:09Z)
- Version: 0.9.0 to 0.10.0, a minor bump (2026-12-07T23:09:09Z)
- Probe: Svix 1.105.0, API 1.1.1, 27 routes. Token leeway 900 s. iss unchecked. get_if_exists, PUT upsert, and idempotency replay seen live (2026-12-07T23:09:09Z)
- Self-check: expected behaviour, acceptance check AC-1 to AC-6, and a minor bump to 0.10.0. [source: agent] (2026-12-07T23:09:09Z)
- Design confirmed: agent (2026-12-07T23:09:10Z)
- Run speed: standard (2026-12-07T23:09:10Z)
- Complete: P0 (2026-12-07T23:09:10Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2026-12-07T23:09:45Z` |
| End | `2026-12-07T23:09:51Z` |
| Wall clock | `0` |
| Wall clock (s) | `6` |
| Model tier | primary |
| Skills loaded | ravintio-plan |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Consistency: clean. ADR-0012 proposed, with six requirements and four units (2026-12-07T23:09:51Z)
- Complete: P1 (2026-12-07T23:09:51Z)

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2026-12-07T23:09:52Z` |
| End | `2026-12-07T23:14:10Z` |
| Wall clock | `4` |
| Wall clock (s) | `258` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- RED: U1-harness (2026-12-07T23:10:09Z)
- GREEN: U1-harness (2026-12-07T23:10:32Z)
- Done: U1-harness (code, inline, none, 2026-12-07T23:10:33Z)
- Deviation: the design gained tsconfig.json, so the type check covers the experiments (2026-12-07T23:11:22Z)
- RED: U2-experiments (2026-12-07T23:11:26Z)
- Learned: PUT on a missing app ignores the path value, so each call without a body uid makes a new app. E-014 proves it (2026-12-07T23:12:06Z)
- GREEN: U2-experiments (2026-12-07T23:12:06Z)
- Done: U2-experiments (code, inline, none, 2026-12-07T23:12:08Z)
- RED: U3-bank (2026-12-07T23:12:22Z)
- GREEN: U3-bank (2026-12-07T23:13:10Z)
- Done: U3-bank (code, inline, none, 2026-12-07T23:13:11Z)
- RED: U4-ci-docs (2026-12-07T23:13:41Z)
- GREEN: U4-ci-docs (2026-12-07T23:14:08Z)
- Done: U4-ci-docs (docs, inline, none, 2026-12-07T23:14:10Z)
- Complete: P2 (2026-12-07T23:14:10Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2026-12-07T23:14:14Z` |
| End | `2026-12-07T23:17:31Z` |
| Wall clock | `3` |
| Wall clock (s) | `197` |
| Model tier | primary |
| Skills loaded | ravintio-validate-and-accept |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Deviation: the docs ship check flagged the Mac run guide. It now lists npm run test:lab (2026-12-07T23:16:53Z)
- Checks: 78 of 78 tests pass in a clean clone. Baseline, consistency, docs, ship docs, prose, and backlog checks clean (2026-12-07T23:17:31Z)
- Live: 18 experiments, 3 stack tests, and 4 browser tests pass (2026-12-07T23:17:31Z)
- Complete: P3 (2026-12-07T23:17:31Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2026-12-07T23:17:46Z` |
| End | `2026-12-07T23:21:32Z` |
| Wall clock | `3` |
| Wall clock (s) | `226` |
| Model tier | primary |
| Skills loaded | ravintio-ship |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Self-corrections: 2. E-014 held a wrong PUT hypothesis, and two CLI experiments lacked the env file (2026-12-07T23:17:47Z)
- Complete: P4 (2026-12-07T23:17:47Z)

- P4 closed: 2026-12-07T23:21:32Z
---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `15` |
| Total wall clock (s) | `907` |
| Total agents spawned | `0` |
| Total MCP calls | `0` |
| Phases using parallelism | `0` |
| Primary tier agent calls | `0` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `2` |
| Phases skipped | `none` |
- CI duration: 195s (run 47942973751, 2026-12-07T23:21:50Z)
- Merged: PR #38 (2026-12-07T23:21:32Z)
