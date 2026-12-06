---
title: "Backlog Entry: 0000028 - Docs units log all three markers at one time"
summary: "Docs units have no failing state, and the marker timing rule lives only in the review skill."
status: "open"
priority: "low"
theme: "pack"
---
# Backlog Entry: 0000028 - Docs units log all three markers at one time

**Source feature:** 0000022-review-skills

**Source phase:** workflow review

**Deferral source:** workflow review of 0000020 to 0000022

**Date filed:** 2026-12-06

---

## Problem

In 0000021, unit U2-docs logged RED, GREEN, and Done at 2026-12-06T02:28:44Z. A docs unit has no failing test, so its RED marks nothing. The rule against three markers at one time appears only in the `ravintio-workflow-review` check list. No implement rule states it.

## Suggested Action

State the marker rule in the implement skill. Let a docs unit log RED from a failing docs ship check, or mark it `Skipped: RED` with the reason.

## Why Deferred

The workflow review found it after the open backlog north star ended. A review changes no pack file.
