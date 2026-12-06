---
title: "Backlog Entry: 0000017 - The lease push path has no live or local test"
summary: "CI deletes the session branch after each squash, so the lease push in Step 5 never runs on this host."
status: "open"
priority: "low"
theme: "pack"
---
# Backlog Entry: 0000017 - The lease push path has no live or local test

**Source feature:** 0000012-deleted-branch-reset

**Source phase:** P3

**Deferral source:** discovered mid-flight

**Date filed:** 2026-12-06

---

## Problem

North-star Step 5 pushes with `--force-with-lease` when the remote branch still exists. On this host the CI cleanup job deleted the branch after PR 6, 7, 8, and 9. Only the text test covers the lease path.

## Suggested Action

Add a test that drives Step 5 against a local bare remote, once with the branch present and once without it.

## Why Deferred

The agent found it while it delivered the review backlog. The north star covers the eight review entries only.
