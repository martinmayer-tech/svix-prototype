---
title: "Feature Brief - ravintio-north-star"
summary: "Let agents build a prototype from a loose north star, deciding and merging each feature themselves."
status: "draft"
version: "0.1.0"
---
# Feature Brief - ravintio-north-star

**Feature ID:** 0000001-ravintio-north-star

> Drafted by the agent from the human's request in the session of 2026-12-05. The human confirms it through the design gate.

## Business Goal

The human wants to give a loose north star for a prototype and leave the build to the agents. Today the pipeline needs the human at every design gate and every merge, so one feature waits on the human several times. RAVINTIO North Star removes those waits for prototype repos. It becomes the only way of working, and a third RAVINTIO product beside Framework and Zero. The agents plan a roadmap, then design, build, validate, and merge each feature alone. Good practice stays enforced, and an ADR records every decision.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| North star | As the human, I write a few loose lines in `plan/north-star.md`, so that the agents know the goal and its limits | must-have | 1 |
| Roadmap | As the agent, I split the north star into small features in `plan/roadmap.md` and keep it current, so that the human can follow and redirect the work | must-have | 1 |
| Self-confirmed discovery | As the agent, I write each feature brief and confirm each design myself against the north star, so that no feature waits on the human | must-have | 1 |
| Decision records | As the human, I read an ADR for every choice the agent made alone, so that I can review and reverse choices later | must-have | 1 |
| Agent merge | As the agent, I squash-merge my own feature PR into `main` after a clean P3 and green CI, so that the next feature builds on it | must-have | 1 |
| Continuous loop | As the agent, I start the next roadmap feature after each merge until the roadmap is done, so that the build continues without prompts | must-have | 1 |
| Risk stops | As the human, I get a stop only for real risks or a north-star conflict, so that I decide only what matters | must-have | 1 |
| Rename | As the human, I find the pack under its new name, `ravintio-north-star/`, so that it can ship as its own product | must-have | 1 |
| Pack tests | As a maintainer, I run a test suite for the pack's scripts and hooks, so that changes to the pack are checked | should-have | 1 |
| Housekeeping | As a maintainer, I get setup output that passes the prose check, and a correct product template | could-have | 1 |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| ravintio-north-star | component-pack | existing (renamed from ravintio-zero) | The pipeline pack: skills, hooks, scripts, templates, standards, and setup |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| `plan/` working files (north star, roadmap, run artifacts) | ravintio-north-star | the human (read and edit) |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| ravintio-north-star | GitHub | `gh` CLI and REST API | Create PRs, read checks, squash-merge |

## Stack

| Concern | Decision |
|---------|----------|
| Language | JavaScript (Node ES modules), Bash, PowerShell, Markdown |
| Runtime | Node 22 |
| Framework | none |
| Frontend | none |
| Database | none |
| ORM | none |
| Testing | `node:test` (built in) |
| IaC | none |
| Cloud | none |
| Compute | none |
| CI | GitHub Actions |
| Build target | local |

## Scope Boundaries

### In Scope
- The rename of the pack to `ravintio-north-star/`
- North-star and roadmap templates, and a north-star skill that runs the loop
- Removal of every human gate and of the gated and autonomous run modes
- A `merge-guard` allowance for the agent's own squash merge
- A branch rule in `check-pr-into-main.mjs` for host session branches
- A resume-detection finding for an active north star
- A `node:test` suite for the changed scripts and hooks
- The two housekeeping fixes from discovery

### Out of Scope
- Parallel feature runs or a background driver
- Building the Svix prototype itself

### Deferred
- A setup flag that writes `plan/north-star.md`. The template covers the need for now.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Test suite time | under 60 s | `node --test "ravintio-north-star/tests/*.test.mjs"` wall clock |
| Guard latency | under 1 s per hook call | test timing of `merge-guard.mjs` |
| Merge safety | 0 agent merges allowed outside the exact squash-merge shapes | `merge-guard` tests |

## Constraints and Assumptions

### Constraints
- Merges into `main` by the agent are acceptable. The human stated these are prototype repos.
- The host session allows pushes to one branch only, and refuses `gh pr` and GraphQL calls. The agent uses `gh api` REST calls.
- Commits carry no AI attribution.

### Assumptions
- GitHub Actions runs `ravintio.yml` on PRs into `main`.

## Scenario Paths

**Happy path:**

> The human writes the north star. The agent writes the roadmap, then runs each feature from P0 to P4, merges it, and moves on. When the roadmap ends, the agent writes a final report and stops.

**First-run path:**

> No roadmap exists. The agent writes `plan/roadmap.md` from the north star, reserves an id for each feature, and commits the roadmap before the first P0.

**Error / sad path:**

> A real risk or a north-star conflict stops the loop with a `Blocked:` line. CI failure on the PR counts as a failing check and gets 5 attempts. A failed merge stops the loop.

**Cross-session continuity:**

> Resume detection reports an active north star. The orchestrator resumes the current feature from its build log, or starts the next roadmap feature.

## Acceptance Criteria

- [ ] With `plan/north-star.md` written, a run needs no human answer from P0 to merge
- [ ] No file in the pack refers to `ravintio-zero/` as a live path
- [ ] Every agent-made decision in a run has an ADR naming the agent as decider
- [ ] `merge-guard` allows the agent's squash merge and blocks every other merge
- [ ] `node --test "ravintio-north-star/tests/*.test.mjs"` passes
