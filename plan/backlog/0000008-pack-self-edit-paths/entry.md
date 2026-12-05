---
title: "Backlog Entry: 0000008 - Stale src/ pack paths and no local skill refresh after a pack edit"
summary: "Pack rules still name src/ravintio-north-star/, and no step refreshes .claude/skills/ after a run edits pack skills."
status: "open"
priority: "low"
theme: "pack"
---
# Backlog Entry: 0000008 - Stale src/ pack paths and no local skill refresh after a pack edit

**Source feature:** 0000003-context-clear-wording

**Source phase:** P0

**Deferral source:** discovered mid-flight

**Date filed:** 2026-12-05

---

## Problem

Rule `p0-gate-pack-paths` in `orchestrator-p0-gate.md:33` says to list `src/ravintio-north-star/` and that two trees hold the same files. That folder doesn't exist. `em-dash-guard.mjs:54` and `prose-check.mjs:37` also name it. The live second tree is `.claude/skills/`, which setup writes and git ignores. No phase skill says to refresh it after a pack edit, so 0000003 copied four files by hand.

## Suggested Action

Replace the `src/ravintio-north-star/` references with the real paths. Add a P2 step for pack edits. Rerun setup, or copy the changed files to `.claude/`. Then diff the trees in P3. Add `.claude/` to the pack-paths rule.

## Why Deferred

The agent found it in the post-run workflow review. The 0000003 north-star limits cover the context-clear wording only.
