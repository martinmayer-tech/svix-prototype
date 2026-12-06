---
title: "Backlog Entry: 0000024 - No pack script writes the post-squash records or waits for CI"
summary: "The agent ran scratchpad helpers for the CI wait, the close-run wait, and the Step 5 records."
status: "open"
priority: "medium"
theme: "pack"
---
# Backlog Entry: 0000024 - No pack script writes the post-squash records or waits for CI

**Source feature:** 0000022-review-skills

**Source phase:** workflow review

**Deferral source:** workflow review of 0000020 to 0000022

**Date filed:** 2026-12-06

---

## Problem

North-star Step 5 items 1, 6, 7, and 8 describe the steps in prose. The agent wrote its own helpers in the scratchpad to run them. A new session loses those helpers.

- The `Merged:` marker takes the record time, not the squash time. PR 14 closed at 2026-12-06T02:36:44Z, and its marker reads 02:37:17Z.
- The helper failed once on a short feature id, before it wrote anything.

## Suggested Action

Add `scripts/ci-wait.mjs` for the check-run and close-run waits. Add `scripts/post-squash.mjs` for the roadmap row, the CI marker, the `Merged:` marker at `closed_at`, the changelog PR field, and the P4 close. Test both against fixture API output.

## Why Deferred

The workflow review found it after the open backlog north star ended. A review changes no pack file.
