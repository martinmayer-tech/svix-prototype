---
title: "Story Map - 0000029-ci-pack-tests"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000029-ci-pack-tests

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Open a PR | CI runs the pack suite with read-only scope | US-001 | REQ-001 |
| Keep the copy | The repo workflow matches the pack file | US-001 | REQ-002 |
| Merge | The agent sees a green `pack-tests` check before the squash | US-001 | REQ-002 |

## Gaps

None.
