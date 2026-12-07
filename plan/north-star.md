---
title: "North Star"
status: "active"
speed: "standard"
---
# North Star

> The human writes this file. A few loose lines are enough. The agent plans, builds, and merges features towards it without a human gate. The agent stops only for a real risk or a north-star conflict.

## Goal

Experiment with this repo to get more experience with it, and learn how to configure Svix. Learn Svix inside out, so the agent can answer a quiz on it as an expert.

### Earlier goal, achieved on 2026-12-07

Prove Svix as a solution for working with partners to register their webhook callbacks from our API events. `plan/north-star-report.md` records the result.

## Limits

- No databases outside of that. Data can be faked or held in memory.

## Quality bar

- System API tests throughout.
- Test and run what can run end to end with Playwright.
- What can't run in the cloud gets tested afterwards on the Mac, on a later run installed locally.

## Status

`status` in the front matter takes `active` or `achieved`. The agent sets `achieved` when the roadmap holds no planned feature. Set it back to `active`, and extend the goal, to restart the loop.

`speed` takes `standard` or `fast`. A missing or unknown value counts as `standard`.
