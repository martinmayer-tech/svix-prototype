---
title: "Backlog Entry: 0000010 - plan/.run-speed shows as an untracked file during a run"
summary: "The run-speed sentinel is neither ignored nor tracked, so a broad git add would commit it."
status: "open"
priority: "low"
theme: "housekeeping"
---
# Backlog Entry: 0000010 - plan/.run-speed shows as an untracked file during a run

**Source feature:** 0000003-context-clear-wording

**Source phase:** P0

**Deferral source:** discovered mid-flight

**Date filed:** 2026-12-05

---

## Problem

The orchestrator writes `plan/.run-speed` at each feature start. `.gitignore` has no rule for it, and ship deletes it at Step 8. During 0000003 it showed as untracked in every `git status`. `plan/.orchestrator-loaded` sits in `.git/info/exclude` instead, which a fresh clone lacks.

## Suggested Action

Add `plan/.run-speed` and `plan/.orchestrator-loaded` to the `.gitignore` that setup writes. Check that ship Step 8 still deletes the run-speed file.

## Why Deferred

The agent found it in the post-run workflow review. The 0000003 north-star limits cover the context-clear wording only.
