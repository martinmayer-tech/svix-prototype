---
title: "North Star"
status: "achieved"
speed: "standard"
---
# North Star

> The human writes this file. A few loose lines are enough. The agent plans, builds, and merges features towards it without a human gate. The agent stops only for a real risk or a north-star conflict.

## Goal

Prove Svix as a solution for working with partners to register their webhook callbacks from our API events.

- Build a complex CRUD OpenAPI that partners would use.
- Develop a portal website that partners use to register their API endpoints, with auth options against each endpoint.
- Each webhook has its own payload shape that the partner endpoints must receive.
- Build a BFF service and website for each partner, along with an API to receive their webhooks.
- Register everything with the same observability system: OpenTelemetry compatible, with a lightweight local install.

## Limits

- No databases outside of that. Data can be faked or held in memory.

## Quality bar

- System API tests throughout.
- Test and run what can run end to end with Playwright.
- What can't run in the cloud gets tested afterwards on the Mac, on a later run installed locally.

## Status

`status` in the front matter takes `active` or `achieved`. The agent sets `achieved` when the roadmap holds no planned feature. Set it back to `active`, and extend the goal, to restart the loop.

`speed` takes `standard` or `fast`. A missing or unknown value counts as `standard`.
