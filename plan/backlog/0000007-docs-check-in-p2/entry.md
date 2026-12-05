---
title: "Backlog Entry: 0000007 - P2 doesn't run the docs ship check"
summary: "docs-check ship first runs at P4, so a living doc that a skill change triggers surfaces only at ship."
status: "open"
priority: "medium"
theme: "implement"
---
# Backlog Entry: 0000007 - P2 doesn't run the docs ship check

**Source feature:** 0000003-context-clear-wording

**Source phase:** P2

**Deferral source:** discovered mid-flight

**Date filed:** 2026-12-05

---

## Problem

The manifest of `docs/architecture-overview.md` lists `ravintio-north-star/skills/**` under `update_when`. P2 of 0000003 judged the doc unaffected and left it. `docs-check.mjs ship --base origin/main` flagged it at P4, and ship then edited a living doc.

## Suggested Action

Add `docs-check.mjs ship --base origin/{base}` to the P2 close in `ravintio-implement`, beside the full suite run. Keep the P4 run as the final check.

## Why Deferred

The agent found it in the post-run workflow review. The 0000003 north-star limits cover the context-clear wording only.
