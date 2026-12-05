---
title: "Backlog Entry: 0000004 - Ship sets the version after it archives the design"
summary: "gate-write blocks the ship version bump, because Step 4 archives design.md before Step 6 writes product.yml."
status: "open"
priority: "high"
theme: "ship"
---
# Backlog Entry: 0000004 - Ship sets the version after it archives the design

**Source feature:** 0000003-context-clear-wording

**Source phase:** P4

**Deferral source:** discovered mid-flight

**Date filed:** 2026-12-05

---

## Problem

`ravintio-ship` Step 4 moves `plan/current/` to the archive. Step 6 then runs `version-files.mjs set`, which writes `product.yml`. `gate-write` blocks that write, because no `plan/current/design.md` exists after Step 4. Run 0000003 copied the confirmed design back for one step to get past the block.

## Suggested Action

Move the version bump before the archive in `ravintio-ship`, for example as Step 3b. Add a pack test that reads the step order. Update `pipeline-reference.md` to match.

## Why Deferred

The north-star limits for 0000003 cover the context-clear wording only. Ship must not edit pack files.
