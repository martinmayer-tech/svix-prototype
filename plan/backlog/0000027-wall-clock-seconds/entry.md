---
title: "Backlog Entry: 0000027 - Whole-minute wall clocks hide short phases"
summary: "7 of 15 phase blocks read 0 minutes, though each phase did real work."
status: "open"
priority: "low"
theme: "metrics"
---
# Backlog Entry: 0000027 - Whole-minute wall clocks hide short phases

**Source feature:** 0000022-review-skills

**Source phase:** workflow review

**Deferral source:** workflow review of 0000020 to 0000022

**Date filed:** 2026-12-06

---

## Problem

`build-log-check.mjs` requires a whole number of minutes. In 0000020 to 0000022, 7 of 15 phase blocks read `0`. Each one wrote real artifacts, such as the plan or the security report.

## Suggested Action

Record `Wall clock` in seconds, or add a seconds field beside it. Update the check, the close script, and the metrics script together.

## Why Deferred

The workflow review found it after the open backlog north star ended. A review changes no pack file.
