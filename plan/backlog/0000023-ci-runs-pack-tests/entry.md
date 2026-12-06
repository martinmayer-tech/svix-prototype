---
title: "Backlog Entry: 0000023 - CI runs no pack tests"
summary: "The CI workflow has no test step, so the pack suite runs only on the agent's machine."
status: "open"
priority: "high"
theme: "ci"
---
# Backlog Entry: 0000023 - CI runs no pack tests

**Source feature:** 0000022-review-skills

**Source phase:** workflow review

**Deferral source:** workflow review of 0000020 to 0000022

**Date filed:** 2026-12-06

---

## Problem

`.github/workflows/ravintio.yml` holds no `node --test` step. The CI runs for PR 12, 13, and 14 took 16s, 12s, and 9s. P3 reports 116 of 116 tests passing, but only from a local clean clone.

## Suggested Action

Add a CI step that runs `node --test 'ravintio-north-star/tests/*.test.mjs'` on every PR. Add a test that asserts the step exists.

## Why Deferred

The workflow review found it after the open backlog north star ended. A review changes no pack file.
