---
name: ravintio-implement
description: Implements requirements with tests and documentation landing together through the TDD loop. Invoked during the implement phase.
---

# RAVINTIO - implement

> You implement the system the plan describes. Code, tests, and documentation land together in this phase. You build against the contract, not beyond it.

<!-- rule: orc-prefix-p2 --> **Prefix.** Begin every reply with `P2 Implement:`, in the form `{prefix} {Status}: {one-liner}`, as in `P2 Implement: Starting: {one-liner}`.

**Times.** Read every time you log with `date -u +%Y-%m-%dT%H:%M:%SZ` and never type one. `build-log-check.mjs` fails a time later than its commit.

**Pack files.** Read each of these from the pack folder before the step that uses it:

- `ravintio-north-star/templates/component.template.yml`
- `ravintio-north-star/templates/data-contract.template.md`
- `ravintio-north-star/standards/code-quality-standards.md`
- `ravintio-north-star/standards/testing-standards.md`
- `ravintio-north-star/standards/build-target-standards.md`

## Input

Precision reading protocol: scope your context by navigating precisely. Never read the entire `plan/` directory unconditionally.

- Component manifest at `src/{component-id}/component.yml`. Read the frontmatter first to decide whether you need the body.
- Execution plan at `plan/current/execution-plan.md` for the architecture overview.
- Requirements at `plan/current/requirements/*.md`. Read only the requirement file you are actively implementing.
- OpenAPI specification at `plan/current/openapi-spec.yaml` (if applicable).
- Domain glossary at `plan/current/domain-glossary.md`. Use its terms in code, comments, file names, and variable names.
- Data contracts at `src/{component-id}/docs/data-contract.md` (if they exist).

**Domain context for existing components.** Before changing an existing component, read its `docs/` set: purpose, interface contract, dependencies, data contract, quirks, and tech debt. Assess the blast radius of the change before writing any code.

Check whether capability skills exist for the declared stack and load them alongside this skill. Do not invent a skill reference that does not exist.

## Build target

<!-- rule: oa-impl-build-target --> When `plan/current/design.md` declares `Build target: docker`:

- <!-- rule: oa-impl-build-target-rules --> Never check host-installed runtimes or tools. Do not run `node`, `python`, `go`, `dotnet`, or equivalents on the host.
- Never fail or warn because a runtime is absent on the host. Expect it to be absent.
- Scaffold Dockerfile-first. Generate the `Dockerfile` and `docker-compose.yml` before any source code.
- All validation runs via `docker build` and `docker run`, never the host toolchain.

When the build target is local, use the host toolchain.

## Outputs

For each component at `src/{component-id}/`, build application code, shared types and validation schemas, and unit tests for pure functions. Also build integration tests for endpoints, contract tests for cross-component interfaces, and declared infrastructure. Documentation for the component lands in the same phase. Never commit code and docs separately.

Build multiple components in dependency order: shared packages, then data owners, then consumers. Finish each component (code, tests, docs) before the next starts. Halt and escalate on a circular dependency.

<!-- rule: oa-impl-library-standards --> Before writing any dependency manifest, check `ravintio-overrides/library-standards/{language}/prefer-avoid.md`, then the pack's `ravintio-north-star/standards/library-standards/` lists. Substitute preferred alternatives for avoided libraries. If an avoided library has no alternative, record the exception in `src/{component-id}/docs/quirks.md` and escalate. Skip the audit when the lists are stubs. Follow `ravintio-north-star/standards/library-standards/_version-policy.md` for version pinning.

<!-- rule: ob-implement-resolver --> Read any other standard or template through the resolver: `node ravintio-north-star/scripts/resolve-override.mjs {standards|templates} {file}`. See `ravintio-north-star/standards/archetype-standards.md`.

Before adding any library or service, check that it is on the approved list. The list is the `Approved dependencies` field of `design.md`. If it is not on the list, weigh it against the north star's limits and the library standards. Record the choice in an ADR with `**Decided by:** agent` and add it to the list. A library that breaks a north-star limit takes the north-star conflict stop.

## TDD inner loop

<!-- rule: piv-implement-impact-suites-first --> Run the suites that `## Test impact` names before the full suite. A failure there costs seconds, not a full run.

For each functional requirement, orchestrate three subagents in sequence. This is the mandatory implementation discipline.

<!-- rule: piv-implement-tdd-loop-block -->
```
for each requirement:
  attempt = 0
  repeat:
    attempt++
    1. dispatch ravintio-test-writer  -> wait for RED (non-zero exit)
    2. dispatch ravintio-implementer  -> wait for GREEN (zero exit)
    if GREEN:
      3. dispatch ravintio-refactor   -> wait for affected-tests GREEN
      4. run the improvement loop     -> up to 2 cycles
      break
    else if attempt >= 5:
      ESCALATE with the 5-attempt exception stop. Do not proceed to the next requirement.
```

<!-- rule: piv-implement-model-tiers --> Pass each dispatch the `model` from that skill's own `recommended_model` field. If a haiku unit fails twice, retry that unit on `sonnet`. The two haiku failures count toward the five attempts, and the five-attempt escalation stays the same.

After 5 failed attempts on one requirement, emit `P2 Implement: Blocked: {requirement} still fails after 5 attempts. Review the escalation and choose the next step.` and stop. Then report the requirement ID, the test file, what each attempt tried, and why it stayed RED. Add your root-cause assessment and a recommended action. Wait for human direction.

<!-- rule: orc-impl-rework --> For each attempt on a requirement after the first, append `Rework: REQ-{nnn} ({unit}): {reason} ({ISO-8601 timestamp})` to the build log. Name the unit whose code or test the fix touched. The marker forms are in `ravintio-north-star/standards/workflow-governance-standards.md`.

Every requirement must have a mapped test whose name includes the requirement ID (for example `describe('req-001-auth: login flow', ...)`). Write E2E tests for critical user flows named in the acceptance criteria. Write to disk after each subagent, and mark each one per "Progress Markers and Interrupted Units" in `ravintio-north-star/standards/agent-dispatch-standards.md`. Do not accumulate work in memory across requirements.

## Inline units

<!-- rule: implement-inline-unit -->
- **An inline unit runs the TDD loop in your own context.** It is a unit of class `content` that applies agreed text or changes one file. Write its failing test, then run `node ravintio-north-star/scripts/build-log-mark.mjs RED {unit}`. Make the change, run the test, then run the script with `GREEN {unit}`. Then run it with `Done {unit} --class content --tier inline --effort none`. The script reads the clock and appends the `RED:`, `GREEN:`, and `Done:` lines, so never type a time. It dispatches no subagent and skips the refactor step and the improvement loop.

<!-- rule: imp-marker-timing --> **Run the unit's check between RED and GREEN.** A code unit runs its failing test. A docs unit runs a test that reads the doc, or the docs ship check, `node ravintio-north-star/scripts/docs-check.mjs ship --base origin/main`. `build-log-mark.mjs` refuses a GREEN in the same second as the unit's RED, and changes no file (ADR-0027). If it refuses, run the check, then mark GREEN again.

<!-- rule: implement-non-inline-subagents -->
- **A unit that is not inline still runs the test-writer, implementer, and refactor subagents.** The loop above applies to it unchanged.

## Test scope

<!-- rule: implement-affected-tests -->
- **Each cycle runs the affected tests.** A cycle runs the new test and the tests that cover the changed files of the unit. It does not run the full suite.

<!-- rule: implement-local-copy -->
- **Copy pack edits to the local copy.** If a unit changes a file under `ravintio-north-star/skills/` or `ravintio-north-star/hooks/enforcement/`, copy it to the same path under `.claude/`. Claude Code runs the `.claude/` copy, so the copy must match before the next tool call. P3 diffs the trees.

<!-- rule: implement-docs-check -->
- **Check the living docs before the suite.** If `docs/manifest/` exists, run `node ravintio-north-star/scripts/docs-check.mjs ship --base origin/{base}` after the docs of the last requirement land. Fix each finding before the full suite starts. P4 Step 3 runs the same check again as the last gate.

<!-- rule: implement-full-suite-once -->
- **One full suite run before P2 completes.** After the last requirement is GREEN, write docs before the suite starts. Then start one full suite run in the background with the command that `node ravintio-north-star/scripts/baseline-command.mjs` prints, and change no file until it ends. The runner fails on a changed tree. Fix any failure before you close P2.

<!-- rule: implement-tests-run-line -->
- **Record the tests.** After each cycle, append `Tests run: REQ-{nnn}: {test files} ({ISO-8601 timestamp})` to the build log. After the full run, append `Tests run: full suite: {n} passed, {m} failed ({ISO-8601 timestamp})`.

## Improvement loop

<!-- rule: piv-implement-improvement-loop --> After refactor confirms affected-tests GREEN, run up to 2 cycles per requirement, as `## Improvement loop` in `ravintio-north-star/standards/agent-dispatch-standards.md` describes. Each cycle dispatches a fresh-context reviewer, then ravintio-refactor in improvement mode with its finding, and appends an `Improve:` marker. The loop stops early on `no change worth making`.

## Rules

- **No routine questions.** Settle open choices from the north star, prior ADRs, and good practice, and record them in an ADR.
- **Implement against the requirements.** The OpenAPI spec defines the contract. Do not add or remove endpoints. Follow the ADRs. Flag a wrong ADR rather than overriding it silently. Do not introduce technology the stack does not declare.
- <!-- rule: rm-impl-schema-changes --> **Schema changes.** Write a migration proposal at `src/{component-id}/docs/migrations/proposed-{desc}.md` first. Never modify a schema directly. Decide an additive change yourself and record it in an ADR. A destructive operation (drop column, drop table, rename) always stops with `P2 Implement: Blocked: destructive schema change proposed at {path}. Approve or reject the migration proposal.` This is a hard limit.
- **Data ownership.** Never write to data owned by another component. Create a data contract before writing any schema code for a component that owns data.
- **Rollbacks are human-initiated, never automatic.** No agent rolls back a deployment, migration, or artifact on its own.
- **Deviation.** If implementation deviates from the spec, plan, or design, update the affected `plan/` or `docs/` artifacts in the same commit. Record the deviation in `docs/quirks.md` and the component manifest. If the deviation breaks a north-star limit, take the north-star conflict stop.
- **Scratch files** go under `$RAVINTIO_STEP_TMP` when the driver sets it, and under `$TMPDIR` otherwise. The Bash tool replaces `$TMPDIR` and keeps `$RAVINTIO_STEP_TMP`. Never write to a hard-coded `/tmp` path, and never delete a path outside the repo. A suite that makes a temp folder removes it with a trap on `EXIT` (rule `scratch-under-tmpdir` in `ravintio-north-star/standards/testing-standards.md`).
- **Quirks and tech debt** go to `src/{component-id}/docs/quirks.md` and `tech-debt.md`, mirrored in the `quality` section of `component.yml`. Never silently work around them.
- **Component manifest close-out.** After the build, update `component.yml`: `data`, `quality`, `pipeline`, `metadata`, and `version`.

## Documentation

This phase produces the docs, alongside the code they describe.

Per-component artifacts at `src/{component-id}/docs/`:

| Artifact | File |
|---|---|
| Component purpose | `purpose.md` |
| Interface contract | `interface-contract.md` |
| Dependencies | `dependencies.md` |
| Data contract (if it owns data) | `data-contract.md` |
| Risk and scope | `risk.md`, `scope.md` |
| Quirks and tech debt (if any) | `quirks.md`, `tech-debt.md` |
| Test coverage summary | `test-coverage.md` |

Living docs at `docs/` describe the current system state. Update them, do not recreate them, and keep them present-tense. History goes to change records only.

| Living doc | Path | Condition |
|---|---|---|
| Component registry | `docs/component-registry.md` | Always |
| Dependency graph | `docs/dependency-graph.md` | Always |
| Architecture overview | `docs/architecture-overview.md` | Always |
| Decisions index | `docs/decisions-index.md` | Always |
| API index | `docs/api-index.md` | When a component exposes an API |

<!-- rule: docs-impl-manifest --> Before each edit under `docs/`, read the doc's manifest in `docs/manifest/`. Refuse an edit outside its `scope`, and put that content where `out_of_scope` says. State only what is true now, in Simplified Technical English. For a new doc, write the manifest first. Read the matching template before you write a living doc for the first time. If `docs/` is absent, fail with a clear message and do not proceed.

Docs rules:

- Account for every artifact. Produce what is missing, or note a legitimate absence explicitly (for example no data contract when `ownsData: false`).
- Keep cross-references consistent: registry links to each purpose doc, and the dependency graph matches the per-component dependency files.
- Check for drift between spec and implementation: endpoints, glossary terms, component boundaries, data ownership, ADR compliance, and dependency direction. Flag drift, do not silently fix it.
- <!-- rule: oa-impl-iteration-log --> Write the change record at `plan/changelog/{feature-id}-{date}.md` from `ravintio-north-star/templates/iteration-log.template.md`.
- File each deferred item and tech debt row as its own `plan/backlog/{id}-{slug}/entry.md` per `ravintio-north-star/templates/backlog-entry.template.md`.

## Parallel dispatch

Independent requirements MUST be dispatched in parallel per `ravintio-north-star/standards/agent-dispatch-standards.md`. Before writing any code:

1. List all requirements for the phase.
2. <!-- rule: piv-implement-parallel-batches --> Take the batches from the `## Concurrency plan` in `plan/current/execution-plan.md`. Do not map dependencies afresh.
3. Dispatch each batch in a single parallel message, in batch order. Record a departure from the batches in the build log with its reason.
4. Record the batch count in the build log. If nothing can be parallelised, state the dependency reason there.

Per-component docs for independent components also parallelise. The registry and dependency graph wait until all component docs exist. If a dispatched subagent finds an out-of-scope bug or gap, it files a `plan/backlog/` entry directly per the dispatch standards.

### Fast batch

When `plan/.run-speed` holds `fast`, dispatch these batches in order, each in one message. Within a batch, every unit writes its own files.

1. <!-- rule: piv-implement-fast-track --> One TDD track per leaf requirement whose files no other track writes. Each track runs test-writer, implementer, refactor, and the improvement loop in sequence.
2. One TDD track per dependent requirement, after its dependencies finish.
3. One unit per independent living doc and per-component doc set, before the full test suite starts.
4. Inline: the registry and dependency graph, then the component manifest close-out.

At `standard`, the steps above apply. The five-attempt escalation stays the same.

### Shared tree

Dispatched units share one working tree.

- <!-- rule: orc-impl-no-tree-git --> Never run `git stash`, `git checkout -- {path}`, `git reset`, or `git clean` while any subagent runs. Each one removes the uncommitted work of the running units.
- To test a clean tree mid-phase, use a scratch clone in a scratch folder.
- If a tree-wide git operation cannot wait, wait for the subagents first. Record in the build log that the step waits for its subagents before the operation.

## Commit cadence

<!-- rule: oa-impl-commit-cadence --> Commit after every requirement's completed TDD cycle at minimum, and after every meaningful artifact write. Never batch changes to the phase end. Each commit carries the code and the docs that describe it together.
