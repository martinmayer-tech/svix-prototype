# Design - 0000001-ravintio-north-star

## Feature
- Problem: The human who builds prototype repos must answer every design gate and merge. A loose goal can't become shipped features while the human is away.
- Adoption mode: greenfield
- Feature ID: 0000001-ravintio-north-star
- Discovery: see `plan/current/discovery.md` (raw discovery findings. Do not embed them here. This document records confirmed decisions only)

## Product Layer
- Product: RAVINTIO North Star, a third RAVINTIO product beside RAVINTIO Framework and RAVINTIO Zero. It derives from the slim RAVINTIO Zero pack in this repo.
- Working model: the human gives a loose north star. The agents plan a roadmap, then design, build, validate, and merge each feature without a human gate. This is the only way of working. Gated and autonomous run modes no longer exist.
- User stories:
  - US-001: As the human, I write a few loose lines in `plan/north-star.md`, so that the agents know the goal and its limits.
  - US-002: As the agent, I split the north star into features in `plan/roadmap.md`, so that the human can follow and redirect the work.
  - US-003: As the agent, I write each brief and confirm each design against the north star, so that no feature waits.
  - US-004: As the human, I read an ADR for every choice the agent made, so that I can review and reverse choices later.
  - US-005: As the agent, I squash-merge my PR into `main` after a clean P3 and green CI, so that the next feature builds on it.
  - US-006: As the agent, I start the next feature after each merge, so that the build continues until the roadmap ends.
  - US-007: As the human, I get a stop only for real risks or a north-star conflict, so that I decide only what matters.
  - US-008: As the human, I find the pack under its new name, `ravintio-north-star/`, so that it can ship as its own product.
  - US-009: As a maintainer, I run a test suite for the pack's scripts and hooks, so that each pack change gets a check.
  - US-010: As a maintainer, I get setup output that passes the prose check, and a correct product template.
- Acceptance criteria confirmed: 5 (see the feature brief). P1 expands them per requirement.
- Constraints: the human allows agent merges into `main`. The host session pushes to one branch only and refuses `gh pr` and GraphQL. Commits carry no AI attribution.
- Integrations: GitHub REST API through `gh api`.

## Architecture Layer
- Latency target: `merge-guard` decides in under 1 s per call.
- Availability target: not applicable (local tooling).
- Scalability target: not applicable. One feature runs at a time.
- Security: no auth of its own. The agent uses the host's GitHub credentials, never in context. Agent merges are the main risk. `merge-guard` allows one exact squash-merge command shape, and ship runs it only after a clean P3 and green CI. Data classification: internal, no regulated data.
- Data privacy: no regulated data.
- Observability: the build log, ADRs, the roadmap's status column, and a final report.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: JavaScript (Node 22 ES modules), Bash, PowerShell, Markdown. Tests with `node:test`. CI with GitHub Actions. Build target: local. No new dependencies.
- Components:
  - `ravintio-north-star`: the pipeline pack, renamed from `ravintio-zero`. This run adds a north-star skill, templates, and tests. It also changes skills, hooks, scripts, standards, setup, and docs.
- Data ownership: `ravintio-north-star` owns the `plan/` working files. The human reads and edits `plan/north-star.md` and `plan/roadmap.md`.
- Deployment: none. Setup copies skills and hooks into `.claude/`. The run re-runs setup after the pack changes land.
- API versioning: not applicable.

### Key decisions (ADRs in P1)
1. **Name and folder.** The product is RAVINTIO North Star. The pack folder moves from `ravintio-zero/` to `ravintio-north-star/`, and every path reference follows. Skill names keep the `ravintio-` prefix. `ravintio-overrides/` keeps its name. The pack's README states its lineage from RAVINTIO Zero.
2. **One workflow.** The north star is the entry point. If `plan/north-star.md` is missing or empty, the agent's only question asks the human for it. No other human gate remains. That removes the design, plan, and acceptance gates. It also removes the run-mode and run-speed questions and the Scope Lock confirmation. `plan/.run-mode` goes away. Run speed defaults to `standard`, and the north star may set `fast`.
3. **New skill.** A `ravintio-north-star` skill owns the outer loop: roadmap writing and upkeep, feature pick, merge, and the final report. The orchestrator keeps P0 and phase routing for one feature.
4. **Self-confirmed P0.** The agent drafts the brief, answers the Scope Lock paths, and confirms the design. The confirmation line reads `Agent confirmed against plan/north-star.md`. Discovery coaching turns into a self-check: the agent answers each gap from the north star, prior ADRs, and good practice.
5. **Decision records.** Each choice the agent makes gets an ADR with `Decided by: agent` and the options it weighed. Small choices group into one ADR per feature.
6. **Hard Limits.** "No code without a confirmed design" keeps its meaning, with the agent as the confirmer. Hard Limits 3 and 4 change: the agent writes the migration proposal, decides additive schema changes itself, and stops only for destructive operations.
7. **Merge.** Ship raises the PR, waits for green CI, and squash-merges after a clean P3. `merge-guard` allows exactly `gh pr merge {n} --squash [--delete-branch]` or `gh api -X PUT repos/{owner}/{repo}/pulls/{n}/merge -f merge_method=squash`. Every other merge stays blocked.
8. **Branches.** Each feature cuts `feat/{feature-id}` from `origin/main`. If the host allows pushes to one branch only, the feature reuses that branch. After the merge, it resets the branch to `origin/main` with `--force-with-lease`. `check-pr-into-main.mjs` also passes host session branches (`claude/*` and `ccr-*`).
9. **Stops.** These exception stops remain:
   - a check still failing after 5 attempts
   - a destructive schema operation
   - a high or critical security finding
   - a failed push or merge
   - a possible credential

   This run adds the north-star conflict. It applies when a feature would break a north-star limit. It also applies when the north star can't settle a choice that is hard to reverse.
10. **Loop end.** When every roadmap feature has shipped, the agent sets the north star to `status: achieved`. It writes `plan/north-star-report.md` and stops. The human can extend the north star to restart the loop.

## Component Paths
- ravintio-zero/
- ravintio-north-star/
- plan/
- docs/
- .github/
- product.yml
- README.md

## Scope
- In: US-001 to US-010.
- Out: parallel feature runs, a background driver, the Svix prototype itself.
- Deferred: a setup flag that writes `plan/north-star.md`. It blocks nothing.

## Assumptions
- GitHub Actions runs the pipeline workflow on PRs into `main` - impact if wrong: "green CI" never arrives. Mitigation: ship stops with `Blocked:` if no check run starts within 10 minutes.
- The host's GitHub token can merge PRs - impact if wrong: the first merge stops the loop with a `Blocked:` line.

## Risks
- Agent merges unreviewed code into `main` - likelihood high, impact low for prototype repos. Mitigation: P3 and CI gates, the ADR trail, and the human's review at any time.
- The loop drifts from the human's intent - likelihood medium, impact medium. Mitigation: the agent commits the roadmap first and keeps it current. A north-star conflict stops the loop.
- Context grows over many features in one session - likelihood medium, impact medium. Mitigation: each feature archives its work, and resume detection restarts the loop from files after compaction.
- A crafted command bypasses the `merge-guard` allowance - likelihood low, impact medium. Mitigation: exact-match patterns and tests for near-miss commands.
- The folder rename misses a path reference - likelihood medium, impact high. Mitigation: a scan for `ravintio-zero` in P3, plus `--doctor` and `hook-check.mjs` after setup.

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
- This bootstrap run still uses the RAVINTIO Zero rules, because the change isn't in place yet. It runs in autonomous mode at standard speed, with this one human gate.
- Baseline command: `true` until P2 adds `node --test "ravintio-north-star/tests/*.test.mjs"`.

## Confirmation
Human confirmed this design before proceeding: yes // Date and Time confirmed: 05 DEC 2026 @ 03:53 PM UTC
