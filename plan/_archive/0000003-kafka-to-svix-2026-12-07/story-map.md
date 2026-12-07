---
title: "Story Map - 0000003-kafka-to-svix"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000003-kafka-to-svix

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Run the stack | Start Kafka and Svix with a token | US-001 | REQ-001 |
| Publish events | core-api sends typed events | US-001 | REQ-002 |
| Relay to Svix | Send each event to each partner once | US-001 | REQ-003 |
| Prove the path | Run the whole path in CI | US-001 | REQ-004 |

## Gaps

None.
