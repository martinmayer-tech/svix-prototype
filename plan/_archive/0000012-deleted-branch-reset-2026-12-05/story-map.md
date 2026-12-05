---
title: "Story Map - 0000012-deleted-branch-reset"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000012-deleted-branch-reset

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| After the squash | Wait for the PR close run to end | US-001 | REQ-001 |
| After the squash | Reset the local branch to `origin/main` | US-001 | REQ-001 |
| After the squash | Push by the remote state: lease push or plain push | US-001 | REQ-001 |
| Keep the record | Revise ADR-0008 for the deleted-branch case | US-001 | REQ-001 |

## Gaps

None.
