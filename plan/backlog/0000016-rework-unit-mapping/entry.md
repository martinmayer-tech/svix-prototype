---
title: "Backlog Entry: 0000016 - Rework lines keyed by a requirement show as unclassified"
summary: "workflow-metrics.mjs counts a Rework line under unclassified when the requirement has no unit with the same id."
status: "open"
priority: "low"
theme: "pack"
---
# Backlog Entry: 0000016 - Rework lines keyed by a requirement show as unclassified

**Source feature:** 0000011-ship-step-order

**Source phase:** P4

**Deferral source:** discovered mid-flight

**Date filed:** 2026-12-06

---

## Problem

`Rework: REQ-{nnn}` lines name a requirement. Units carry names such as `U1-tap`. In 0000011 the dispatch table listed one rework as `unclassified`. The metrics script maps a rework to a class only when the ids match.

## Suggested Action

Map each REQ id to its unit through the execution plan, or ask the `Rework:` line to name the unit as well.

## Why Deferred

The agent found it while it delivered the review backlog. The north star covers the eight review entries only.
