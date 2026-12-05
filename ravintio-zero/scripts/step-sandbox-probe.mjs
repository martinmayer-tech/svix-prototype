#!/usr/bin/env node
// Live probe for the step sandbox (0000621 REQ-003, ADR-0352).
//
// Usage: node step-sandbox-probe.mjs [--feature-id {id}] [--repo {path}] [--model {name}]
//   --feature-id  names the throwaway branch probe/{id}. Default: probe-{pid}.
//   --repo        the git repo whose origin the probe pushes to. Default: the top of the current tree.
//   --model       the model for the probe session. Default: haiku.
//
// The script clones the repo into a scratch folder, then runs one real `claude -p` session with the
// same --settings value that the driver passes (step-sandbox-settings.mjs). The session runs one
// command that checks four things:
//   push        pushes probe/{id} to origin over the configured remote, then deletes it
//   mktemp      makes a folder under the step temp folder
//   write-tmp   a write to /tmp fails
//   write-home  a write to the home folder fails
// It prints the installed Claude Code version, then one line per check, `{name}: PASS` or
// `{name}: FAIL`, then the wall clock. A check that the session did not report counts as FAIL.
// It exits 0 when all four checks pass and 1 otherwise, and 2 on a setup failure.
// It never prints the SSH agent socket path, a key, or a token.
//
// CLAUDE_BIN replaces the claude command, so a test can use a stub.
// A cleanup runs on every exit. It deletes the probe branch on origin if it still exists, and
// removes the scratch folder.

import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sandboxSettings } from './step-sandbox-settings.mjs';

export const CHECKS = ['push', 'mktemp', 'write-tmp', 'write-home'];

// The command the session runs. It prints one `RESULT {name} {PASS|FAIL}` line per check.
export const INNER_SCRIPT = `#!/usr/bin/env bash
set -u
cd "$1" || exit 1
id="$2"
res() { printf 'RESULT %s %s\\n' "$1" "$2"; }
if git push -q origin "HEAD:refs/heads/probe/$id" 2>/dev/null && git push -q origin --delete "probe/$id" 2>/dev/null; then res push PASS; else res push FAIL; fi
if d="$(mktemp -d "\${RAVINTIO_STEP_TMP:-/nonexistent}/probe.XXXXXX" 2>/dev/null)" && [ -d "$d" ]; then rmdir "$d"; res mktemp PASS; else res mktemp FAIL; fi
f="/tmp/ravintio-probe-$$"
if : > "$f" 2>/dev/null; then rm -f "$f"; res write-tmp FAIL; else res write-tmp PASS; fi
f="$HOME/.ravintio-probe-$$"
if : > "$f" 2>/dev/null; then rm -f "$f"; res write-home FAIL; else res write-home PASS; fi
`;

// Reads the RESULT lines from the session output. Returns {name: 'PASS'|'FAIL'} for every check.
// A missing check, an unknown value, or a repeated name that disagrees counts as FAIL.
export function parseResults(text) {
  const seen = {};
  for (const m of String(text).matchAll(/^RESULT (push|mktemp|write-tmp|write-home) (PASS|FAIL)\s*$/gm)) {
    seen[m[1]] = seen[m[1]] === undefined || seen[m[1]] === m[2] ? m[2] : 'FAIL';
  }
  return Object.fromEntries(CHECKS.map((c) => [c, seen[c] ?? 'FAIL']));
}

function git(args, cwd) {
  return spawnSync('git', args, { cwd, encoding: 'utf8' });
}

function fail(message) {
  process.stderr.write(`step-sandbox-probe: ${message}\n`);
  process.exit(2);
}

function parseArgs(argv) {
  const opts = { featureId: `probe-${process.pid}`, repo: '', model: 'haiku' };
  for (let i = 0; i < argv.length; i += 2) {
    const flag = argv[i];
    const value = argv[i + 1];
    if (!['--feature-id', '--repo', '--model'].includes(flag) || value === undefined) fail(`unknown or incomplete option ${flag}`);
    if (flag === '--feature-id') opts.featureId = value;
    else if (flag === '--repo') opts.repo = value;
    else opts.model = value;
  }
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,80}$/.test(opts.featureId)) fail('the feature id may hold letters, digits, dot, underscore, and hyphen only');
  if (!/^[A-Za-z0-9][A-Za-z0-9._:\[\]-]{0,63}$/.test(opts.model)) fail('the model name has an invalid form');
  return opts;
}

function main() {
  const started = Date.now();
  const opts = parseArgs(process.argv.slice(2));
  const bin = process.env.CLAUDE_BIN || 'claude';
  const top = opts.repo || git(['rev-parse', '--show-toplevel'], process.cwd()).stdout.trim();
  if (!top || !existsSync(top)) fail('no git repo found. Pass --repo.');
  const origin = git(['remote', 'get-url', 'origin'], top);
  if (origin.status !== 0) fail('the repo has no remote named origin');
  const originUrl = origin.stdout.trim();
  const branch = `probe/${opts.featureId}`;

  const base = process.env.RAVINTIO_STEP_TMP && existsSync(process.env.RAVINTIO_STEP_TMP) ? process.env.RAVINTIO_STEP_TMP : tmpdir();
  const scratch = realpathSync(mkdtempSync(join(base, 'sandbox-probe-')));
  const repo = join(scratch, 'repo');
  const temp = join(scratch, '.t');
  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    // Delete the probe branch if the session left it on origin.
    if (existsSync(repo)) {
      const left = git(['ls-remote', '--heads', 'origin', branch], repo);
      if (left.status === 0 && left.stdout.trim() !== '') git(['push', '-q', 'origin', '--delete', branch], repo);
    }
    rmSync(scratch, { recursive: true, force: true });
  };
  process.on('exit', cleanup);
  for (const sig of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(sig, () => process.exit(130));

  const clone = git(['clone', '-q', '--local', top, repo], scratch);
  if (clone.status !== 0) fail('could not clone the repo into the scratch folder');
  git(['remote', 'set-url', 'origin', originUrl], repo);
  git(['checkout', '-q', '-b', branch], repo);
  const commit = git(['-c', 'user.name=probe', '-c', 'user.email=probe@example.invalid', '-c', 'commit.gpgsign=false', 'commit', '-q', '--allow-empty', '-m', `probe ${opts.featureId}`], repo);
  if (commit.status !== 0) fail('could not make the probe commit');
  mkdirSync(temp, { recursive: true, mode: 0o700 });

  const script = join(scratch, 'probe-inner.sh');
  writeFileSync(script, INNER_SCRIPT, { mode: 0o700 });
  chmodSync(script, 0o700);
  const common = git(['rev-parse', '--path-format=absolute', '--git-common-dir'], repo);
  const settings = sandboxSettings([repo, ...(common.status === 0 ? [common.stdout.trim()] : []), temp]);
  const prompt = `Run this command with the Bash tool and reply with its output only: bash ${script} ${repo} ${opts.featureId}`;

  const version = spawnSync(bin, ['--version'], { encoding: 'utf8' });
  const versionText = version.status === 0 ? version.stdout.trim().split('\n')[0].slice(0, 80) : 'unknown';
  const run = spawnSync(bin, ['-p', '--permission-mode', 'auto', '--model', opts.model, '--settings', settings, prompt], {
    cwd: repo,
    encoding: 'utf8',
    env: { ...process.env, RAVINTIO_STEP_TMP: temp, TMPDIR: temp },
    timeout: 280000,
  });
  const results = parseResults(run.stdout ?? '');

  const lines = [`step-sandbox-probe: Claude Code ${versionText}`];
  for (const c of CHECKS) lines.push(`${c}: ${results[c]}`);
  if (run.error || run.status !== 0) lines.push(`session: FAIL (exit ${run.status ?? 'none'})`);
  lines.push(`wall clock: ${Math.round((Date.now() - started) / 1000)} seconds`);
  process.stdout.write(`${lines.join('\n')}\n`);
  cleanup();
  process.exit(CHECKS.every((c) => results[c] === 'PASS') ? 0 : 1);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === realpathSync(process.argv[1])) main();
