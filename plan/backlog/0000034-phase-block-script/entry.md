---
title: "Backlog Entry: 0000034 - No pack script opens or closes a phase block"
summary: "The agent writes each build-log phase block and its times from a scratchpad helper."
status: "open"
priority: "medium"
theme: "pack"
---
# Backlog Entry: 0000034 - No pack script opens or closes a phase block

**Source feature:** 0000032-log-fidelity

**Source phase:** P0

**Deferral source:** discovered mid-flight

**Date filed:** 2026-12-06

---

## Problem

Rules `phase-close-block` and `shp-orch-build-log-block` describe the phase block in prose. The agent wrote a scratchpad helper to open and close each block, to read the clock, and to work out the wall clock. A new session loses the helper. `build-log-mark.mjs` covers the unit markers only.

## Suggested Action

Add `scripts/build-log-phase.mjs open|close|line`. It writes the block from the template, reads the clock, and fills `End`, `Wall clock`, and `Wall clock (s)`. Test it against a temp build log.

## Why Deferred

The agent found it while it delivered the review backlog. The north star covers 0000023 to 0000028 only.
