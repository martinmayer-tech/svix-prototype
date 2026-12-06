---
title: "North Star"
status: "achieved"
speed: "standard"
---
# North Star

> The human writes this file. A few loose lines are enough. The agent plans, builds, and merges features towards it without a human gate. The agent stops only for a real risk or a north-star conflict.

## Goal

Deliver every open backlog item from the 0000003 workflow review: 0000002, 0000004, 0000005, 0000006, 0000007, 0000008, 0000009, and 0000010.

The first goal, now achieved, was a short test run that fixed the context hygiene wording. PR 3 shipped it.

## Limits

None.

## Quality bar

Pack defaults.

## Status

`status` in the front matter takes `active` or `achieved`. The agent sets `achieved` when the roadmap holds no planned feature. Set it back to `active`, and extend the goal, to restart the loop.

`speed` takes `standard` or `fast`. A missing or unknown value counts as `standard`.
