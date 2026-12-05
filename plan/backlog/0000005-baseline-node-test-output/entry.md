---
title: "Backlog Entry: 0000005 - The baseline recorder can't read the pack's own test output"
summary: "baseline-failures.mjs record exits 2 on plain node:test output, so every run writes the baseline file by hand."
status: "open"
priority: "medium"
theme: "baseline"
---
# Backlog Entry: 0000005 - The baseline recorder can't read the pack's own test output

**Source feature:** 0000003-context-clear-wording

**Source phase:** P0

**Deferral source:** discovered mid-flight

**Date filed:** 2026-12-05

---

## Problem

`product.yml` sets `baselineCommand` to `node --test 'ravintio-north-star/tests/*.test.mjs'`. `scripts/baseline-failures.mjs` reads only the pack runner format and needs a `Feature suites:` line. On the node:test output it exits 2, so P0 step 3 falls back to a hand-written `baseline-failures.md`. The P3 `check` mode has the same gap.

## Suggested Action

Teach `baseline-failures.mjs` to read node:test TAP output: the `# fail` count and the `not ok` lines. Or give the pack a runner script that prints the expected totals. Add a test with a node:test sample.

## Why Deferred

The agent found it in the post-run workflow review. The 0000003 north-star limits cover the context-clear wording only.
