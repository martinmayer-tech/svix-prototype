---
title: "Backlog Entry: 0000002 - Reset a session branch that CI deleted"
summary: "The loop's reset step fails when the CI cleanup job has already deleted the merged session branch."
status: "open"
priority: "high"
theme: "loop"
---
# Backlog Entry: 0000002 - Reset a session branch that CI deleted

**Source feature:** 0000001-ravintio-north-star

**Source phase:** P4

**Deferral source:** discovered mid-flight

**Date filed:** 2026-12-05

---

## Problem

Step 5 of `ravintio-north-star/skills/ravintio-north-star/SKILL.md` resets the session branch with `git push --force-with-lease`. After the merge of PR 1, the `cleanup-branch` job in `.github/workflows/ravintio.yml` deleted `ccr-fecc8ded-5vh61h`. The lease push then failed with `stale info`. The agent ran `git fetch --prune origin` and pushed the branch again without force.

## Suggested Action

Add a case to Step 5: if `git ls-remote --heads origin {branch}` finds no branch, run `git fetch --prune origin` and push with `-u` and no force. Add a matching line to ADR-0008 or a new ADR.

## Why Deferred

PR 1 had already merged, and `gate-write` blocks pack edits outside a run. The next feature can fold it in at P0.

## Recurrence

The cleanup job deleted the session branch after PR 3 and again after PR 4 in feature 0000003. Each time the agent ran `git fetch --prune origin`, reset the local branch with `git checkout -B` to `origin/main`, and pushed with `-u` and no force. The Step 5 lease push never ran.
