---
title: "Backlog Entry: 0000006 - Ship writes records after the PR, and the CI marker step can't run here"
summary: "The CI duration marker step names an order that can't happen, uses a refused command, and each post-PR record commit starts CI again."
status: "open"
priority: "medium"
theme: "ship"
---
# Backlog Entry: 0000006 - Ship writes records after the PR, and the CI marker step can't run here

**Source feature:** 0000003-context-clear-wording

**Source phase:** P4

**Deferral source:** discovered mid-flight

**Date filed:** 2026-12-05

---

## Problem

Rule `shp-ci-duration-marker` says to append the marker to the archived build log "before Step 5". The marker needs the CI wait from Step 10, which comes after Step 5. The rule also names `gh run view`, which this host refuses. The build report therefore read `Longest CI run 0`. Step 9 also updates the changelog `PR:` field after the PR exists. Each such commit starts a new CI run before the final squash.

## Suggested Action

Move the CI marker and the changelog PR link to the post-squash commit that the north-star skill already makes in Step 5. Give a REST form: `gh api repos/{owner}/{repo}/actions/runs?head_sha={sha}`. Let the build report read the marker from that commit, or mark the CI row `not measured` at ship.

## Why Deferred

The agent found it in the post-run workflow review. The 0000003 north-star limits cover the context-clear wording only.
