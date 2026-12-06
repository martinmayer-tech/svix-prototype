---
title: "Backlog Entry: 0000037 - The log check fails every archived log after the squash"
summary: "Check 6 of build-log-check.mjs reads git history, which the squash rewrites, so no archived log passes on main."
status: "open"
priority: "medium"
theme: "pack"
---
# Backlog Entry: 0000037 - The log check fails every archived log after the squash

**Source feature:** 0000036-park-rest-api

**Source phase:** workflow review

**Deferral source:** workflow review of 0000029 to 0000036

**Date filed:** 2026-12-06

---

## Problem

`build-log-check.mjs` passed each log at ship. On `main`, it fails all six archived logs from 0000029 to 0000036 with `Early Complete` findings. Check 6 compares each `Complete:` time with the first artefact commit in git history. The squash merge replaces the branch commits with one later commit, so every phase looks early. The 0000032 run dropped a planned test of the archived logs for the same reason. The workflow review cannot use the check on archives.

## Suggested Action

Skip check 6 for a log that holds a `Merged:` line, or for a log under `plan/_archive/`. Report the skip in the output. Then add the test that runs the check on every archived log on `main`.

## Why Deferred

The workflow review found it. The review changes no pack file.
