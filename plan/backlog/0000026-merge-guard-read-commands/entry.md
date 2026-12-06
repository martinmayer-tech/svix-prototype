---
title: "Backlog Entry: 0000026 - merge-guard blocks read-only commands"
summary: "The fail-closed wire blocks a grep, a heredoc, or an API read that holds gh, api, and the guarded word."
status: "open"
priority: "low"
theme: "hooks"
---
# Backlog Entry: 0000026 - merge-guard blocks read-only commands

**Source feature:** 0000022-review-skills

**Source phase:** workflow review

**Deferral source:** workflow review of 0000020 to 0000022

**Date filed:** 2026-12-06

---

## Problem

The wire trips on `gh`, `api`, and the guarded word anywhere in one command (ADR-0007).

- In 0000020 it blocked a PR read. That chain also held the P2 close, so the agent rebuilt the log.
- In this review it blocked a `grep` over skill text.
- In this review it also blocked a heredoc that wrote these backlog entries.

## Suggested Action

Keep the fail-closed wire. Add to the block message and to `hook-enforcement.md`: search with the Grep tool, and run each read on its own, apart from any log write.

## Why Deferred

The workflow review found it after the open backlog north star ended. A review changes no pack file.
