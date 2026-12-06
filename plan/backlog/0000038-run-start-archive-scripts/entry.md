---
title: "Backlog Entry: 0000038 - The run start and the archive run by hand"
summary: "The agent writes the sentinels, the baseline, the archive, and the build report phase table by hand in every run."
status: "open"
priority: "medium"
theme: "pack"
---
# Backlog Entry: 0000038 - The run start and the archive run by hand

**Source feature:** 0000036-park-rest-api

**Source phase:** workflow review

**Deferral source:** workflow review of 0000029 to 0000036

**Date filed:** 2026-12-06

---

## Problem

In each of the six runs, the agent did these steps by hand:

- At P0: set the roadmap row to `active`, write `plan/.orchestrator-active`, `plan/.orchestrator-ack`, and `plan/.run-speed`, run the clean-clone baseline, and record it.
- At P4: copy `plan/current/` to the archive, remove it, remove the sentinels, and type the build report phase table from the log.

In 0000040, the agent ran the baseline before it opened the P0 block, so P0 reads 1 second. A typed table can disagree with the log. The 0000035 report shows P4 at 6 seconds, and the closed log shows 60. The build-log template also still says to copy and fill in each block by hand, although `build-log-phase.mjs` now writes it.

## Suggested Action

Add `scripts/run-start.mjs {feature-id}` for the P0 steps. It opens the P0 block before it runs the baseline. Add `scripts/run-archive.mjs {feature-id}` for the P4 steps. The archive script writes the build report phase table from the log and appends `workflow-metrics.mjs` output. Name both in the P0 start and ship rules. Point the template comment at `build-log-phase.mjs`.

## Why Deferred

The workflow review found it. The review changes no pack file.
