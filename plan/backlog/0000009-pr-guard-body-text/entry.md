---
title: "Backlog Entry: 0000009 - The PR guard blocks a PR create command whose text names the squash command"
summary: "A gh api command that creates a PR is blocked when any part of the command holds the guarded word."
status: "open"
priority: "low"
theme: "hooks"
---
# Backlog Entry: 0000009 - The PR guard blocks a PR create command whose text names the squash command

**Source feature:** 0000003-context-clear-wording

**Source phase:** P4

**Deferral source:** discovered mid-flight

**Date filed:** 2026-12-05

---

## Problem

`hooks/enforcement/merge-guard.mjs:61` blocks any command that holds `gh`, `api`, and the guarded word. In 0000003 the PR create call for PR 4 failed, because a here-document in the same command named the PR 3 squash. A backlog generator script failed the same way. The ship skill doesn't warn about this, and the block message offers no create form.

## Suggested Action

In `ravintio-ship` Step 9, tell the agent to write the PR body with the Write tool. The create call then runs as a command on its own. The guard could also pass `gh api repos/{owner}/{repo}/pulls -f base=` create calls that hold no guarded API path.

## Why Deferred

The agent found it in the post-run workflow review. The 0000003 north-star limits cover the context-clear wording only.
