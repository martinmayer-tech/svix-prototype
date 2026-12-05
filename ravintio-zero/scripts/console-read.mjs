// console-read.mjs - the readers of the local web console (0000641).
//
// Every function reads files that the driver and the steps write, and returns plain data. None
// writes a file or runs a script, except createPrPoller, which runs `gh pr list` at most once a
// minute. The status comes from initiative-status.mjs, so the console never forks that view.
//
// Log text is data. Each text a reader returns passes through redact(), is cut to MAX_TEXT
// characters, and holds no control character. A reader refuses a symlink at any plan path it reads.
//
// It has no dependencies beyond Node and initiative-status.mjs.

import { existsSync, lstatSync, readFileSync, readdirSync, statfsSync, openSync, readSync, closeSync, fstatSync } from 'node:fs';
import { join } from 'node:path';
import { execFile } from 'node:child_process';
import { collect, Stop, readText, listDir, refuseLinks, field } from './initiative-status.mjs';

const LOCK = 'plan/.initiative-runner.lock';
const QUEUE = 'plan/.initiative-queue';
const WORKTREES = 'plan/.initiative-worktrees';
const LOGS = 'plan/.initiative-logs';
const BUILD_LOG = 'plan/current/build-log.md';
const MAX_TEXT = 200;
const TAIL_BYTES = 64 * 1024;
const MAX_LINES = 200;
const WALK_LIMIT = 20000;
const STEP_N = /^[1-9][0-9]{0,2}$/;
const QUEUE_NAME = /^[A-Za-z0-9._-]{1,80}$/;

// Token and key shapes. Each pattern replaces its whole match.
const SECRETS = [
  /\bgh[pousr]_[A-Za-z0-9]{20,}\b/g,
  /\bgithub_pat_[A-Za-z0-9_]{20,}\b/g,
  /\bsk-[A-Za-z0-9_-]{16,}\b/g,
  /\bAKIA[0-9A-Z]{16}\b/g,
  /\bxox[abprs]-[A-Za-z0-9-]{10,}\b/g,
  /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/g,
  /\bBearer\s+[A-Za-z0-9._~+/=-]{12,}/gi,
  /\b[0-9a-f]{32,}\b/gi,
  /\b((?:api[_-]?key|token|secret|password|passwd)["']?\s*[:=]\s*["']?)[^\s"',;]{6,}/gi,
];

/** Replaces token and key shapes with [redacted]. */
export function redact(text) {
  let out = String(text);
  for (const re of SECRETS) {
    out = out.replace(re, (m, prefix) => (typeof prefix === 'string' && prefix !== '' && m.startsWith(prefix) ? `${prefix}[redacted]` : '[redacted]'));
  }
  return out;
}

/** One line of safe text: no control character, no secret, at most MAX_TEXT characters. */
export function clean(text, max = MAX_TEXT) {
  const flat = redact(String(text).replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim());
  return flat.length > max ? flat.slice(0, max) : flat;
}

function isLink(path) {
  try {
    return lstatSync(path).isSymbolicLink();
  } catch {
    return false;
  }
}

function alive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return e.code === 'EPERM';
  }
}

/** The driver lock: { exists, pid, alive }. A lock that holds anything but one pid has pid null. */
export function readLock(root) {
  refuseLinks(root, LOCK);
  const text = readText(root, LOCK);
  if (text === null) return { exists: false, pid: null, alive: false };
  const m = /^\s*([0-9]{1,10})\s*$/.exec(text);
  const pid = m ? Number(m[1]) : null;
  return { exists: true, pid, alive: pid !== null && alive(pid) };
}

const PHASE = /^###\s+(P[0-4]):/;

function lastPhase(text) {
  let phase = '';
  for (const line of text.split(/\r?\n/)) {
    const m = PHASE.exec(line.trim());
    if (m) phase = m[1];
  }
  return phase;
}

const OPEN = /\b(Blocked|Question):/;
const CLOSE = /\bResolved:/;

function openStops(text) {
  let open = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim().replace(/^[-*#>\s]+/, '');
    if (CLOSE.test(line)) open = [];
    else if (OPEN.test(line) && !/\bComplete:/.test(line)) open.push(clean(line));
  }
  return open;
}

/** The run in plan/current/ for a repo with no initiative, or null. */
export function readRun(root) {
  const text = readText(root, BUILD_LOG);
  if (text === null) return null;
  const feature = /^#\s+Build Log\s+-\s+(\S+)/m.exec(text);
  return { featureId: feature ? clean(feature[1], 80) : '', phase: lastPhase(text), stops: openStops(text) };
}

/** The run state. It returns { error } on a refusal and { initiative: null, run } with no chart. */
export function readStatus(root) {
  let s;
  try {
    s = collect(root);
  } catch (e) {
    if (!(e instanceof Stop)) throw e;
    if (/no initiative at/.test(e.message)) {
      try {
        return { initiative: null, run: readRun(root) };
      } catch (err) {
        if (err instanceof Stop) return { error: err.message };
        throw err;
      }
    }
    return { error: clean(e.message) };
  }
  try {
    const lock = readLock(root);
    const text = readText(root, 'plan/current-initiative/initiative.md') || '';
    const heading = /^#\s+(.+)$/m.exec(text);
    const stopSteps = new Set(s.stops.keys());
    const steps = s.chart.steps.map((st) => {
      let state = 'pending';
      if (s.merged.has(st.step)) state = 'merged';
      else if (s.ready.has(st.step)) state = 'ready';
      else if (stopSteps.has(st.step)) state = 'stopped';
      else if (s.running.has(st.step)) state = 'running';
      return { step: st.step, featureId: clean(st.featureId, 80), title: clean(st.title), lane: st.lane, after: st.after, state, pr: s.ready.get(st.step) ?? null };
    });
    const stops = [];
    for (const n of [...s.stops.keys()].sort((a, b) => a - b)) for (const t of s.stops.get(n)) stops.push({ step: n, text: clean(t) });
    return {
      initiative: { title: heading ? clean(heading[1]) : '', position: Number(field(text, 'position')) || null, paused: existsSync(join(root, 'plan/.initiative-control/pause')) },
      driver: { state: lock.exists ? 'running' : 'stopped', pid: lock.pid, alive: lock.alive },
      counts: { merged: s.merged.size, ready: s.ready.size, running: s.running.size, pending: s.pending, total: s.chart.steps.length },
      steps,
      ready: [...s.ready.keys()].sort((a, b) => a - b).map((n) => ({ step: n, pr: s.ready.get(n) })),
      running: [...s.running].sort((a, b) => a - b),
      stops,
    };
  } catch (e) {
    if (e instanceof Stop) return { error: clean(e.message) };
    throw e;
  }
}

// The build log of a step: its worktree, or plan/current/ when no worktree exists.
function stepFiles(root, n) {
  const wt = `${WORKTREES}/step-${n}/plan/current`;
  return { dir: wt, log: readText(root, `${wt}/build-log.md`) };
}

/** The phase and progress of one step, from its build log and execution plan. */
export function readStep(root, n) {
  const step = String(n);
  if (!STEP_N.test(step)) return { error: 'bad step number' };
  try {
    let { dir, log } = stepFiles(root, step);
    if (log === null) {
      dir = 'plan/current';
      log = readText(root, BUILD_LOG);
    }
    if (log === null) return { step: Number(step), phase: '', units: null, criteria: null, stops: [] };
    const phase = lastPhase(log);
    const done = log.split(/\r?\n/).filter((l) => /^[-*]\s+Done:\s/.test(l.trim())).length;
    const plan = readText(root, `${dir}/execution-plan.md`);
    const planned = plan === null ? 0 : (plan.split(/\r?\n/).filter((l) => /^\|\s*U[0-9]+\s*\|/.test(l)).length);
    const evidence = readText(root, `${dir}/acceptance-evidence.md`);
    let criteria = null;
    if (evidence !== null) {
      const boxes = evidence.split(/\r?\n/).filter((l) => /^\s*[-*]\s+\[[ xX]\]/.test(l));
      criteria = { verified: boxes.filter((l) => /\[[xX]\]/.test(l)).length, total: boxes.length };
    }
    return { step: Number(step), phase, units: { done, planned }, criteria, stops: openStops(log) };
  } catch (e) {
    if (e instanceof Stop) return { error: clean(e.message) };
    throw e;
  }
}

// The same lines initiative-watch.mjs prints as events (eventLine there).
function eventLine(line) {
  const t = line.trim().replace(/^[-*#>\s]+/, '');
  if (/\b(Blocked|Question|Resolved|Complete):/.test(t)) return t;
  return '';
}

/** Event lines from each step build log, and one line for each ready PR. */
export function readEvents(root) {
  const events = [];
  const logs = [];
  try {
    for (const name of listDir(root, WORKTREES)) {
      const m = /^step-(.+)$/.exec(name);
      if (!m || !STEP_N.test(m[1])) continue;
      const text = readText(root, `${WORKTREES}/${name}/plan/current/build-log.md`);
      if (text !== null) logs.push([Number(m[1]), text]);
    }
    const own = readText(root, BUILD_LOG);
    if (own !== null) logs.push([null, own]);
    for (const [step, text] of logs) {
      for (const line of text.split(/\r?\n/)) {
        const e = eventLine(line);
        if (e) events.push({ step, text: clean(e) });
      }
    }
    const status = readStatus(root);
    for (const r of status.ready || []) events.push({ step: r.step, text: `ready: PR #${r.pr}` });
    if (status.driver && status.driver.state === 'stopped' && status.initiative) events.push({ step: null, text: 'driver stopped' });
  } catch (e) {
    if (e instanceof Stop) return [{ step: null, text: clean(e.message) }];
    throw e;
  }
  return events;
}

function toolDetail(input) {
  if (!input || typeof input !== 'object') return '';
  for (const k of ['command', 'file_path', 'path', 'pattern', 'url', 'query', 'description', 'prompt']) {
    if (typeof input[k] === 'string' && input[k] !== '') return input[k];
  }
  return '';
}

// Turns one stream event into zero or more { kind, text } lines. Tool results are never shown.
function summarise(event) {
  const out = [];
  if (!event || typeof event !== 'object') return out;
  if (event.type === 'system' && event.subtype === 'hook_response') {
    const code = Number(event.exit_code ?? event.exitCode ?? 0);
    out.push({ kind: 'hook', blocked: code !== 0, text: `${event.hook_name ?? 'hook'} exit ${code}` });
    return out;
  }
  if (event.type !== 'assistant' || !event.message || !Array.isArray(event.message.content)) return out;
  for (const item of event.message.content) {
    if (!item || typeof item !== 'object') continue;
    if (item.type === 'tool_use' && typeof item.name === 'string') {
      const input = item.input || {};
      if (item.name === 'Task' || item.name === 'Agent') out.push({ kind: 'agent', text: `agent started ${input.subagent_type ?? ''} ${input.description ?? ''}` });
      else out.push({ kind: 'tool', text: `${item.name} ${String(toolDetail(input)).split('\n')[0]}` });
    } else if (item.type === 'text' && typeof item.text === 'string' && item.text.trim() !== '') {
      out.push({ kind: 'text', text: item.text.trim().split('\n')[0] });
    }
  }
  return out;
}

/** The tail of a step log as readable lines. A line that is not JSON is skipped. */
export function readLog(root, n) {
  const step = String(n);
  if (!STEP_N.test(step)) return { error: 'bad step number', lines: [] };
  try {
    refuseLinks(root, `${LOGS}/step-${step}.log`);
  } catch (e) {
    return { error: clean(e.message), lines: [] };
  }
  const file = join(root, LOGS, `step-${step}.log`);
  if (!existsSync(file)) return { step: Number(step), lines: [] };
  const fd = openSync(file, 'r');
  let text;
  try {
    const size = fstatSync(fd).size;
    const start = Math.max(0, size - TAIL_BYTES);
    const buf = Buffer.alloc(size - start);
    readSync(fd, buf, 0, buf.length, start);
    text = buf.toString('utf8');
    if (start > 0) text = text.slice(text.indexOf('\n') + 1);
  } finally {
    closeSync(fd);
  }
  const lines = [];
  for (const raw of text.split('\n')) {
    if (!raw.trim().startsWith('{')) continue;
    let event;
    try {
      event = JSON.parse(raw);
    } catch {
      continue;
    }
    for (const l of summarise(event)) lines.push({ ...l, text: clean(l.text) });
  }
  return { step: Number(step), lines: lines.slice(-MAX_LINES) };
}

/** The queue items, and the PR states from a poller when one is given. */
export function readQueue(root, poller = null) {
  const items = [];
  try {
    for (const name of listDir(root, QUEUE)) {
      if (!QUEUE_NAME.test(name)) continue;
      const dir = join(root, QUEUE, name);
      const file = join(dir, 'item.md');
      if (isLink(dir) || isLink(file) || !existsSync(file)) continue;
      const text = readFileSync(file, 'utf8').slice(0, 64 * 1024);
      const step = /^\*\*Step:\*\* ([1-9][0-9]{0,2})[ \t]*$/m.exec(text);
      const dest = /^\*\*Destination:\*\* (\S[^\r\n]*?)[ \t]*$/m.exec(text);
      items.push({ name, step: step ? Number(step[1]) : null, destination: dest ? clean(dest[1]) : '' });
    }
  } catch (e) {
    if (e instanceof Stop) return { error: clean(e.message), items: [], prs: [] };
    throw e;
  }
  return { items, prs: poller ? poller.last : [] };
}

function rollupState(rollup) {
  if (!Array.isArray(rollup) || rollup.length === 0) return 'none';
  const states = rollup.map((c) => String(c.conclusion || c.state || c.status || '').toUpperCase());
  if (states.some((s) => ['FAILURE', 'ERROR', 'TIMED_OUT', 'CANCELLED', 'STARTUP_FAILURE'].includes(s))) return 'failing';
  if (states.every((s) => ['SUCCESS', 'NEUTRAL', 'SKIPPED'].includes(s))) return 'passing';
  return 'pending';
}

/**
 * A poller for the open PRs and their CI state. get() runs `gh pr list` when the last call is at
 * least minGapMs old, and returns the cached answer otherwise. calls counts the gh runs.
 */
export function createPrPoller(root, { minGapMs = 60000, now = Date.now } = {}) {
  const poller = { calls: 0, last: [], error: '', at: null };
  poller.get = () => new Promise((resolve) => {
    const t = now();
    if (poller.at !== null && t - poller.at < minGapMs) return resolve(poller.last);
    poller.at = t;
    poller.calls += 1;
    execFile('gh', ['pr', 'list', '--state', 'open', '--limit', '50', '--json', 'number,headRefName,statusCheckRollup'], { cwd: root, timeout: 20000, maxBuffer: 1024 * 1024 }, (err, stdout) => {
      if (err) {
        poller.error = clean(err.message);
        return resolve(poller.last);
      }
      try {
        poller.last = JSON.parse(stdout).map((p) => ({ number: Number(p.number), branch: clean(p.headRefName, 120), ci: rollupState(p.statusCheckRollup) }));
        poller.error = '';
      } catch {
        poller.error = 'gh printed unreadable output';
      }
      resolve(poller.last);
    });
  });
  return poller;
}

// Bytes under a folder. A symlink counts as zero and is never followed. The walk stops at WALK_LIMIT files.
function folderBytes(dir) {
  let bytes = 0;
  let files = 0;
  let truncated = false;
  const stack = [dir];
  while (stack.length > 0) {
    const d = stack.pop();
    let names;
    try {
      names = readdirSync(d);
    } catch {
      continue;
    }
    for (const name of names) {
      const p = join(d, name);
      let st;
      try {
        st = lstatSync(p);
      } catch {
        continue;
      }
      if (st.isSymbolicLink()) continue;
      if (st.isDirectory()) stack.push(p);
      else {
        bytes += st.size;
        if (++files >= WALK_LIMIT) return { bytes, truncated: true };
      }
    }
  }
  return { bytes, truncated };
}

/** The free disk space, and the size of each worktree with its temp folder. */
export function readHealth(root) {
  let freeBytes = null;
  try {
    const f = statfsSync(root);
    freeBytes = Number(f.bavail) * Number(f.bsize);
  } catch {
    freeBytes = null;
  }
  const worktrees = [];
  try {
    for (const name of listDir(root, WORKTREES)) {
      const dir = join(root, WORKTREES, name);
      if (isLink(dir) || !lstatSync(dir).isDirectory()) continue;
      const total = folderBytes(dir);
      const temp = existsSync(join(dir, '.t')) && !isLink(join(dir, '.t')) ? folderBytes(join(dir, '.t')) : { bytes: 0 };
      worktrees.push({ name: clean(name, 80), bytes: total.bytes, tempBytes: temp.bytes, truncated: Boolean(total.truncated) });
    }
  } catch (e) {
    if (!(e instanceof Stop)) throw e;
  }
  return { freeBytes, worktrees };
}
