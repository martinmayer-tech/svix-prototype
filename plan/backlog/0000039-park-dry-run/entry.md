---
title: "Backlog Entry: 0000039 - Park has no live check that raises no PR"
summary: "A live park raises a real chore PR, so the 0000036 run verified the REST calls against a fake only."
status: "open"
priority: "low"
theme: "pack"
---
# Backlog Entry: 0000039 - Park has no live check that raises no PR

**Source feature:** 0000036-park-rest-api

**Source phase:** workflow review

**Deferral source:** workflow review of 0000029 to 0000036

**Date filed:** 2026-12-06

---

## Problem

The 0000036 run did not run park live, because a live run raises a real chore PR on `main`. Tests drove `finish-pr` against a fake gh, and a live read checked the list call only. The create call has not run against GitHub.

## Suggested Action

Add `--dry-run` to `park` and `finish-pr`. It runs the live list call, then prints the push and create calls it would make, and changes nothing. Test it, then run it live in P3.

## Why Deferred

The workflow review found it. The review changes no pack file.
