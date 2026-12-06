---
title: "Backlog Entry: 0000025 - Ship names gh pr create, which the host refuses"
summary: "The ship skill and the session commands reference list gh pr create first."
status: "open"
priority: "medium"
theme: "pack"
---
# Backlog Entry: 0000025 - Ship names gh pr create, which the host refuses

**Source feature:** 0000022-review-skills

**Source phase:** workflow review

**Deferral source:** workflow review of 0000020 to 0000022

**Date filed:** 2026-12-06

---

## Problem

The cloud host refuses `gh pr` commands. These files still name `gh pr create`:

- `skills/ravintio-ship/SKILL.md` rule `rm-ship-option1-commands` and rule `shp-pr-attribution-check`.
- `skills/ravintio-orchestrator/references/orchestrator-session-commands.md` line 35.
- `skills/ravintio-orchestrator/scripts/park.mjs` comment.

Rule `shp-pr-request-file` already names the `gh api ... --input` form that worked for PR 12 to PR 15.

## Suggested Action

Lead with the `gh api ... --input {file}` form in each file. Keep `gh pr create` as the form for hosts that allow it.

## Why Deferred

The workflow review found it after the open backlog north star ended. A review changes no pack file.
