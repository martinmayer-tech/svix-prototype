---
title: "Backlog Entry: 0000015 - P4 wall clock ends before the archive and the PR"
summary: "Ship Step 3 closes the P4 block, so the P4 time misses the archive, the PR, and CI."
status: "open"
priority: "medium"
theme: "pack"
---
# Backlog Entry: 0000015 - P4 wall clock ends before the archive and the PR

**Source feature:** 0000013-check-automation

**Source phase:** P4

**Deferral source:** discovered mid-flight

**Date filed:** 2026-12-06

---

## Problem

Ship Step 3 fills the P4 `End` row and the Summary before the version bump, the archive, and the PR. In 0000013 and 0000014 the P4 block reads 0 minutes, but each P4 took about two minutes. Rerun markers in 0000014 also landed after `Complete: P4`.

## Suggested Action

Close the P4 block in the north-star post-squash commit, next to the CI duration line. Keep a P4 checkpoint line at Step 3 for the build-log check.

## Why Deferred

The agent found it while it delivered the review backlog. The north star covers the eight review entries only.
