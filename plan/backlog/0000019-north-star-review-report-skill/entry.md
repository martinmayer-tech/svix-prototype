---
title: "Backlog Entry: 0000019 - No skill writes the downloadable north star review report"
summary: "The agent wrote the human-facing report for the review backlog north star by hand."
status: "open"
priority: "low"
theme: "pack"
---
# Backlog Entry: 0000019 - No skill writes the downloadable north star review report

**Source feature:** 0000014-pack-housekeeping

**Source phase:** P4

**Deferral source:** human request

**Date filed:** 2026-12-06

---

## Problem

At loop end, the north-star skill writes `plan/north-star-report.md` from its template. The human then asked for a fuller downloadable report. The agent wrote `north-star-review-backlog-report.md` by hand, with a flow chart, live evidence, departures, gaps, and the open backlog. No skill or template sets those sections or sources each number from the archives.

## Suggested Action

Add a skill, or a step in north-star Step 6, that writes the downloadable report from a new template. Source each row from the roadmap, archives, ADRs, build logs, and backlog. Include departures from the rules and criteria that didn't run. Offer the file at loop end.

## Why Deferred

The human asked for a backlog entry. The north star has the status achieved, and no run is active.
