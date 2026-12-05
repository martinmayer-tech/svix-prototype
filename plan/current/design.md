# Design - 0000001-north-star-mode

## Feature
- Problem: The human who builds prototype repos must answer every design gate and merge. A loose goal can't become shipped features while the human is away.
- Adoption mode: greenfield
- Feature ID: 0000001-north-star-mode
- Discovery: see `plan/current/discovery.md` (raw discovery findings. Do not embed them here. This document records confirmed decisions only)

## Product Layer
- User stories:
  - US-001: As the human, I write a few loose lines in `plan/north-star.md`, so that the agents know the goal and its limits.
  - US-002: As the agent, I split the north star into features in `plan/roadmap.md`, so that the human can follow and redirect the work.
  - US-003: As the agent, I write each brief and confirm each design against the north star, so that no feature waits.
  - US-004: As the human, I read an ADR for every choice the agent made alone, so that I can review and reverse choices later.
  - US-005: As the agent, I squash-merge my PR into `main` after a clean P3 and green CI, so that the next feature builds on it.
  - US-006: As the agent, I start the next feature after each merge, so that the build continues until the roadmap ends.
  - US-007: As the human, I get a stop only for real risks or a north-star conflict, so that I decide only what matters.
  - US-008: As a maintainer, I run a test suite for the pack's scripts and hooks, so that each pack change gets a check.
  - US-009: As a maintainer, I get setup output that passes the prose check, and a correct product template.
- Acceptance criteria confirmed: 4 (see the feature brief). P1 expands them per requirement.
- Constraints: the human allows agent merges into `main` in north-star mode. The host session pushes to one branch only and refuses `gh pr` and GraphQL. Commits carry no AI attribution.
- Integrations: GitHub REST API through `gh api`.

## Architecture Layer
- Latency target: `merge-guard` decides in under 1 s per call.
- Availability target: not applicable (local tooling).
- Scalability target: not applicable. One feature runs at a time.
- Security: no auth of its own. The agent uses the host's GitHub credentials, never in context. The `merge-guard` allowance is the main risk. It applies only while `plan/north-star.md` holds `status: active`. It allows one exact squash-merge command shape, after a clean P3 and green CI. Data classification: internal, no regulated data.
- Data privacy: no regulated data.
- Observability: the build log, ADRs, the roadmap's status column, and a final report.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: JavaScript (Node 22 ES modules), Bash, PowerShell, Markdown. Tests with `node:test`. CI with GitHub Actions. Build target: local. No new dependencies.
- Components:
  - `ravintio-zero`: the pipeline pack. This run adds a north-star skill, templates, and `ravintio-zero/tests/`. It also changes skills, hooks, scripts, standards, and docs.
- Data ownership: `ravintio-zero` owns the `plan/` working files. The human reads and edits `plan/north-star.md` and `plan/roadmap.md`.
- Deployment: none. Setup copies skills and hooks into `.claude/`. The run re-runs setup after the pack changes land.
- API versioning: not applicable.

### Key decisions (ADRs in P1)
1. **Activation.** North-star mode is on while `plan/north-star.md` holds `status: active`. No new sentinel or setup flag.
2. **New skill.** A `ravintio-north-star` skill owns the loop: roadmap writing and upkeep, feature pick, the self-confirmed P0, merge, and the final report. The orchestrator hands over to it when resume detection reports an active north star.
3. **Self-confirmed P0.** The agent drafts the brief, answers the Scope Lock paths, and confirms the design. The confirmation line reads `Agent confirmed against plan/north-star.md`. Each choice the agent makes alone gets an ADR with `Decided by: agent (north-star mode)` and the options it weighed. Run mode is always `autonomous`.
4. **Hard Limit 1 wording.** "A confirmed design" means confirmed by the human, or by the agent in north-star mode. `gate-write` checks only that `design.md` exists, so the hook needs no change.
5. **Merge.** In north-star mode, ship squash-merges the PR after a clean P3 and green CI. `merge-guard` allows exactly `gh pr merge {n} --squash [--delete-branch]` or `gh api -X PUT repos/{owner}/{repo}/pulls/{n}/merge -f merge_method=squash`, and only while the north star is active. Every other merge stays blocked.
6. **Branches.** Each feature cuts `feat/{feature-id}` from `origin/main`. If the host allows pushes to one branch only, the feature reuses that branch and resets it to `origin/main` after the merge with `--force-with-lease`. `check-pr-into-main.mjs` also passes host session branches (`claude/*` and `ccr-*`).
7. **Stops.** The existing exception stops stay. This run adds one stop: a north-star conflict. It applies when a feature would break a north-star limit. It also applies when the north star can't settle a choice that is hard to reverse.
8. **Loop end.** When every roadmap feature has shipped, the agent sets the north star to `status: achieved`, writes `plan/north-star-report.md`, and stops.

## Component Paths
- ravintio-zero/
- plan/
- docs/
- .github/
- product.yml

## Scope
- In: US-001 to US-009.
- Out: parallel feature runs, a background driver, changes to gated or autonomous mode outside north-star mode, the Svix prototype itself.
- Deferred: a setup flag that writes `plan/north-star.md`. It blocks nothing.

## Assumptions
- GitHub Actions runs `ravintio.yml` on PRs into `main` - impact if wrong: "green CI" never arrives, so the merge step stops. Mitigation: ship treats a repo with no check runs after 10 minutes as a `Blocked:` stop.
- The host's GitHub token can merge PRs - impact if wrong: the first merge stops the loop with a `Blocked:` line.

## Risks
- Agent merges unreviewed code into `main` - likelihood high, impact low for prototype repos. Mitigation: north-star mode only, P3 and CI gates, ADR trail, milestone review by the human at any time.
- The loop drifts from the human's intent - likelihood medium, impact medium. Mitigation: the agent commits the roadmap first and keeps it current. A north-star conflict stops the loop.
- Context grows over many features in one session - likelihood medium, impact medium. Mitigation: each feature archives its work, and resume detection restarts the loop from files after compaction.
- A crafted command bypasses the `merge-guard` allowance - likelihood low, impact medium. Mitigation: exact-match patterns and tests for near-miss commands.

## Dependencies
- Upstream: GitHub REST API, GitHub Actions.
- Downstream: every later run in this repo.
- Approved dependencies: none. Node built-ins only.

## Active Skills
None

## Skill Map
P1 fills this table per requirement.

## Repo Instructions
None

## Run settings
- Product id: `svix-prototype`, version `0.1.0`, `versionPolicy: explicit`. The run writes `product.yml` after the gate.
- Run mode: `autonomous`. Run speed: `standard`.
- Baseline command: `true` until P2 adds `node --test ravintio-zero/tests/`.

## Confirmation
Human confirmed this design before proceeding: pending // Date and Time confirmed: pending
