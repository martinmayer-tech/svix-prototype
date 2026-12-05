---
title: "North Star"
status: "achieved"
speed: "standard"
---
# North Star

> The human writes this file. A few loose lines are enough. The agent plans, builds, and merges features towards it without a human gate. The agent stops only for a real risk or a north-star conflict.

## Goal

A short test run of the loop. Fix the context hygiene wording in the orchestrator skill. The rule tells the agent to issue `/clear`, which an agent can't do. The rule should say what the agent does instead, and it must never ask the human to clear context.

## Limits

Keep the change to the context-clear wording and the records it needs. Change no other pipeline behaviour.

## Quality bar

Pack defaults.

## Status

`status` in the front matter takes `active` or `achieved`. The agent sets `achieved` when the roadmap holds no planned feature. Set it back to `active`, and extend the goal, to restart the loop.

`speed` takes `standard` or `fast`. A missing or unknown value counts as `standard`.
