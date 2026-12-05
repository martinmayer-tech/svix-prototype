---
title: "Story Map - 0000001-ravintio-north-star"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000001-ravintio-north-star

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Set the goal | Write `plan/north-star.md` from the template | US-001 | REQ-001 |
| Set the goal | Answer the one question when the north star is missing | US-001 | REQ-001 |
| Plan the route | Split the north star into features in `plan/roadmap.md` | US-002 | REQ-002 |
| Plan the route | Keep the roadmap status current after each feature | US-002 | REQ-002 |
| Run a feature | Draft the brief and confirm the design against the north star | US-003 | REQ-003 |
| Run a feature | Run P1 to P3 with no human gate | US-003 | REQ-003 |
| Run a feature | Record each agent decision in an ADR | US-004 | REQ-004 |
| Ship a feature | Raise the PR and wait for green CI | US-005 | REQ-005 |
| Ship a feature | Squash-merge the PR through the allowed shape | US-005 | REQ-005 |
| Ship a feature | Reset the session branch to `origin/main` | US-005 | REQ-005 |
| Continue | Pick the next roadmap feature after each merge | US-006 | REQ-006 |
| Continue | Write the final report when the roadmap ends | US-006 | REQ-006 |
| Continue | Resume the loop after a context reset | US-006 | REQ-006 |
| Stop | Stop on a real risk or a north-star conflict | US-007 | REQ-007 |
| Find the pack | Open the pack under `ravintio-north-star/` | US-008 | REQ-008 |
| Check the pack | Run `node --test "ravintio-north-star/tests/*.test.mjs"` | US-009 | REQ-009 |
| Install the pack | Run setup and get prose-clean output | US-010 | REQ-010 |
| Install the pack | Read a correct `baselineCommand` comment | US-010 | REQ-010 |
| Steer the run | Edit the north star mid-run to redirect the agent | none | gap: out of scope |

## Gaps

- Redirect mid-run: the brief says the human can follow and redirect. The roadmap re-read at each feature pick covers that. A live interrupt mechanism is out of scope.
