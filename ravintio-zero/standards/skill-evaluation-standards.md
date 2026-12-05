---
title: "Skill evaluation standards"
summary: "The local runner that scores fixed briefs, the rule that it never runs in CI, and the score formula."
status: "active"
version: "0.1.0"
---
# Skill evaluation standards

Read this file when you change a skill and want a before-and-after score. The script `ravintio-zero/scripts/eval-run.mjs` drives fixed briefs through the pipeline and prints a score per brief.

## Command

```bash
node ravintio-zero/scripts/eval-run.mjs --yes
```

The runner reads every `*.md` file in `ravintio-zero/scripts/eval-briefs/`, in name order. The folder holds three briefs. It clones the repo at `HEAD` once for each brief into the output folder. It then runs `claude -p` in the clone with the brief as the prompt.

| Option | Effect |
|--------|--------|
| `--yes` | Confirms the model calls. Without it the runner prints the brief count and exits 2. |
| `--briefs {dir}` | Reads briefs from another folder. |
| `--out {dir}` | Keeps the clones and results in this folder. The default is a new folder in the system temp folder. |
| `--repo {dir}` | Clones this repo. The default is the repo that holds the working folder. |
| `--claude {command}` | Names the command to run. The default is `claude`. |
| `--claude-args "{args}"` | Adds arguments after the prompt, such as a permission mode. |
| `--timeout {seconds}` | Fails a brief that runs longer. The default is 3600. |

## Local only

The suite runs locally on request, on the maintainer's own Claude account. It never runs in CI.

- If the environment sets `CI` or `GITHUB_ACTIONS`, the runner exits 2 before it starts any command.
- If you omit `--yes`, the runner exits 2 before it starts any command.
- The pack holds no workflow job that runs the runner.
- The runner reads and writes no credential. The `claude` command uses your own login.

Each brief starts a full pipeline run, so each one costs paid model calls.

## Score

The runner scores each run from `ravintio-zero/scripts/workflow-metrics.mjs`. The metrics are in `workflow-governance-standards.md`.

- The score is 100 minus 20 for each breach, with a floor of 0.
- A failed run scores 0. A run fails in any of these cases:
  - The command exits non-zero.
  - The command times out.
  - The run leaves no run folder with a `build-log.md`.
- The run folder is a new folder in the clone's `plan/_archive/`, or `plan/current/` if the run did not ship.

The score tracks workflow breaches. It does not grade the quality of the built feature.

## Compare a skill change

1. Commit or stash your work, so `HEAD` holds the skill text you want to score.
2. Run the command and save the table.
3. Change the skill, commit, and run the command again.
4. Compare the two tables brief by brief.

A model run varies from one run to the next. Repeat a run before you trust a small difference.

## Name the skill, model, and ref

| Option | Effect |
|--------|--------|
| `--skill {name}` | Names the skill under test. The default is `ravintio-orchestrator`. |
| `--model {name}` | Passes `--model {name}` to `claude` and labels the run. The default label is `default`. |
| `--ref {ref}` | Checks out this commit, branch, or tag in each clone before the run. The default is `HEAD`. |

The runner checks that the ref names a commit. A brief with a ref that is not a commit scores 0 with the note `ref not found`.

The runner always adds `--output-format json` to the `claude` arguments. It reads the cost, the turns, and the token counts from that output. A field it cannot read stays `null`.

## Rubric items

Each brief has five rubric items.

| Item | Source |
|------|--------|
| `workflow` | The score from the Score section. |
| `criteria` | The rows of `verification-report.md` with the outcome `verified`, as a share of all rows. |
| `tool_calls` | `num_turns` from the `claude` output. |
| `tokens` | The sum of the input, output, cache creation, and cache read token counts. |
| `cost_usd` | `total_cost_usd` from the `claude` output. |

The runner writes every item to `results.json` in the output folder. The file also holds the skill, its commit, the model, and the ref. The skill commit is the last commit in the clone that touched `ravintio-zero/skills/{skill}`.

## Compare two runs

```bash
node ravintio-zero/scripts/eval-compare.mjs {folder-a} {folder-b}
```

The command reads `results.json` in each folder. It prints each rubric item for each brief with both values side by side. It needs no server and no key. To compare two skill commits, run the runner twice with `--ref`. To compare two models, run it twice with `--model`.

## Send traces to Langfuse

Pass `--langfuse` to send one trace for each brief to a Langfuse v4 server. Each trace carries the tags `skill:{name}`, `commit:{sha}`, and `model:{name}`, and one Langfuse score for each rubric item that holds a value. Each trace is an experiment item over the dataset `ravintio-skill-evaluation`, with one experiment for each skill commit and model. Traces go over OpenTelemetry to `/api/public/otel/v1/traces`, and scores go to `/api/public/scores`.

1. Install Langfuse with the local install guide in `docs/langfuse-local-install.md`.
2. Install the packages once with `npm ci --ignore-scripts --prefix ravintio-zero/scripts/eval-langfuse`.
3. Export `LANGFUSE_PUBLIC_KEY`, `LANGFUSE_SECRET_KEY`, and `LANGFUSE_BASE_URL`.

`--langfuse` needs Node.js 22 or later. While it builds the client, the runner ignores the `OTEL_EXPORTER_OTLP_` variables, `LANGFUSE_LOG_LEVEL`, and `LANGFUSE_DEBUG`. The runner refuses a server address that holds a user name or a password.

`--langfuse` needs `LANGFUSE_BASE_URL`. If it is unset or empty, the runner exits 2 before any model call. The packages would otherwise send the keys to Langfuse Cloud. The runner also exits 2 if the value starts with `http://` and the host is not `localhost`, `127.0.0.1`, or `[::1]`.

The runner reads the keys from the environment only. It never prints or writes a key. It redacts a key in any error line. If a key is missing, the runner exits 2 before it starts any command.

If Langfuse rejects any event or an upload fails, the runner prints one line with the server message and exits 1. The score table and `results.json` stay in the output folder.

The `claude` command gets a copy of the environment without any `LANGFUSE_` variable, and without an `OTEL_` variable that holds a key. It runs as your user, so it could still read the runner process or the Langfuse `.env` file. The runner also scrubs the key text from `claude-output.txt`. Redaction matches the exact key text, so it does not cover an encoded key.

The runner loads the Langfuse and OpenTelemetry packages from `ravintio-zero/scripts/eval-langfuse/node_modules` only. If that folder lacks one, the runner exits 2 and asks you to run `npm ci`.

## Trusted input

- The option `--langfuse-module {path}` imports and runs that file as code, with both keys in its environment. Name only a file you trust. The tests use it.
- Treat the briefs folder as trusted input. The runner skips a brief that is a symlink or has an empty or dot name. It exits 2 if it skips every brief.
- Treat the `--repo` project as trusted input. The runner runs `claude` in a clone of it, with that project's own settings, hooks, and `CLAUDE.md`.
