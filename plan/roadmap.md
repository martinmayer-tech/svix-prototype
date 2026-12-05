---
title: "Roadmap"
north-star: "plan/north-star.md"
---
# Roadmap

> The agent writes this file from `plan/north-star.md` and keeps it current. The human may read it, reorder rows, or drop rows at any time. The agent reads it again before each feature pick.

## Features

Status takes `planned`, `active`, `shipped`, or `dropped`. The agent picks the first `planned` row in order.

| Order | Feature id | Title | Outcome towards the north star | Status | PR |
|-------|-----------|-------|-------------------------------|--------|----|
| 1 | 0000003-context-clear-wording | Context-clear wording | The context hygiene rules say what the agent does, and never ask the human to clear context | shipped | [#3](https://github.com/martinmayer-tech/svix-prototype/pull/3) |

## Change log

One line per change to the table after the first commit: `{ISO-8601 time}: {change} ({reason})`.

- 2026-12-05T22:14:12Z: roadmap written from the north star.
- 2026-12-05T22:14:32Z: 0000003-context-clear-wording set to active (first planned row).
- 2026-12-05T22:22:21Z: 0000003-context-clear-wording set to shipped (PR 3 merged).
