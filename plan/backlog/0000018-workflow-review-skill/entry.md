---
title: "Backlog Entry: 0000018 - No skill runs the post-run workflow review"
summary: "The agent reviewed the workflow against a run by hand, with no checklist or fixed output."
status: "open"
priority: "medium"
theme: "pack"
---
# Backlog Entry: 0000018 - No skill runs the post-run workflow review

**Source feature:** 0000014-pack-housekeeping

**Source phase:** P4

**Deferral source:** human request

**Date filed:** 2026-12-06

---

## Problem

After 0000003, the human asked for a full review of the workflow against the run. The agent read the build log, archive, ADRs, and hook blocks with no set method. It then filed backlog 0000005 to 0000010 and wrote `workflow-review-0000003.md` from scratch. No pack skill names the sources, the checks, or the output shape. Another run could miss a source or file entries in a different form.

## Suggested Action

Add a `ravintio-workflow-review` skill. It reads the build logs, build reports, hook blocks, self-corrections, and CI records of the named runs. It compares each against the pack rules, files one backlog entry per gap with `reserve-id.mjs`, and writes a review report from a template. It offers the report as a downloadable Markdown file.

## Why Deferred

The human asked for a backlog entry. The north star has the status achieved, and no run is active.
