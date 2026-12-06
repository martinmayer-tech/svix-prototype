---
title: "Backlog Entry: 0000033 - park.mjs calls gh pr, which the host refuses"
summary: "The park script lists and raises its chore PR with gh pr commands, so park fails on a cloud host."
status: "open"
priority: "low"
theme: "pack"
---
# Backlog Entry: 0000033 - park.mjs calls gh pr, which the host refuses

**Source feature:** 0000031-host-command-docs

**Source phase:** P0

**Deferral source:** discovered mid-flight

**Date filed:** 2026-12-06

---

## Problem

`skills/ravintio-orchestrator/scripts/park.mjs` runs `gh pr list` and `gh pr create` in code. The cloud host refuses `gh pr` commands, so the park command fails there. No pack test covers `park.mjs`.

## Suggested Action

Switch both calls to the REST form with a `--repo owner/repo` argument. Drive the script with the fake `gh` from `tests/gh-fake.mjs` and a local bare remote.

## Why Deferred

Backlog 0000025 named the comment only. The code change needs its own tests, which 0000031 does not cover.
