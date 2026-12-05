// console-control.mjs - the controls of the local web console (0000641).
//
// Each control runs a script that the coordinator also runs, or writes the file that script writes.
// There are six controls: pause, cancelPause, driverStart, driverStop, queueAdd, and queueDrain.
// The module has no control that merges a PR, resumes a step, prompts a step, or edits the tree.
//
// Every control returns { status, body }. A refusal returns a 4xx status and one error line, and
// changes nothing. The options are:
//   readOnly      Every control returns 403.
//   driverScript  The driver to start. It defaults to initiative-run.mjs beside this file.
//
// It has no dependencies beyond Node, console-read.mjs, and the initiative scripts.

import { spawnSync, spawn } from 'node:child_process';
import { existsSync, lstatSync, mkdirSync, openSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readLock, clean } from './console-read.mjs';
import { Stop, refuseLinks } from './initiative-status.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const PAUSE_SCRIPT = join(HERE, 'initiative-pause.mjs');
const QUEUE_SCRIPT = join(HERE, 'initiative-queue.mjs');
const RUN_SCRIPT = join(HERE, 'initiative-run.mjs');
const PAUSE_FILE = 'plan/.initiative-control/pause';
const QUEUE = 'plan/.initiative-queue';
const LOGS = 'plan/.initiative-logs';
const STEP_N = /^[1-9][0-9]{0,2}$/;
const NAME = /^[A-Za-z0-9._-]{1,80}$/;
const DESTINATION = /^plan\/[A-Za-z0-9._{}/-]{1,190}$/;
const MAX_CONTENT = 60 * 1024;

const reply = (status, body) => ({ status, body });
const fail = (status, error) => reply(status, { ok: false, error });

function destinationOk(dest) {
  if (typeof dest !== 'string' || !DESTINATION.test(dest)) return false;
  if (dest.split('/').some((part) => part === '' || part === '.' || part === '..')) return false;
  // The driver and the watcher own these folders.
  return !/^plan\/\.initiative-/.test(dest);
}

function isLink(path) {
  try {
    return lstatSync(path).isSymbolicLink();
  } catch {
    return false;
  }
}

/** Builds the controls for one repo root. */
export function createControls(root, { readOnly = false, driverScript = RUN_SCRIPT } = {}) {
  const guard = (fn) => async (...args) => {
    if (readOnly) return fail(403, 'read-only mode: controls are off');
    try {
      return await fn(...args);
    } catch (e) {
      if (e instanceof Stop) return fail(409, clean(e.message));
      return fail(500, clean(e.message || 'control failed'));
    }
  };

  return {
    // Writes the file that "initiative-pause.mjs request" writes, by running it.
    pause: guard(() => {
      const r = spawnSync(process.execPath, [PAUSE_SCRIPT, 'request', '--root', root], { encoding: 'utf8' });
      if (r.status !== 0) return fail(409, clean(r.stderr || r.stdout || 'pause request failed'));
      return reply(200, { ok: true, output: clean(r.stdout) });
    }),

    // Removes the pause request. A missing file is not an error.
    cancelPause: guard(() => {
      refuseLinks(root, PAUSE_FILE);
      const file = join(root, PAUSE_FILE);
      if (existsSync(file)) rmSync(file, { force: true });
      return reply(200, { ok: true });
    }),

    // Starts the driver when no lock exists. Its output goes to plan/.initiative-logs/driver.log.
    driverStart: guard(() => {
      const lock = readLock(root);
      if (lock.exists) return fail(409, lock.alive ? `a driver already runs (pid ${lock.pid})` : 'a lock file exists. Read the lock before you start a driver');
      refuseLinks(root, LOGS);
      const dir = join(root, LOGS);
      mkdirSync(dir, { recursive: true, mode: 0o700 });
      refuseLinks(root, `${LOGS}/driver.log`);
      const fd = openSync(join(dir, 'driver.log'), 'a', 0o600);
      const child = spawn(process.execPath, [driverScript, '--root', root], { cwd: root, detached: true, stdio: ['ignore', fd, fd] });
      child.on('error', () => {});
      child.unref();
      return reply(200, { ok: true, pid: child.pid ?? null });
    }),

    // Signals the pid in the lock with SIGTERM. The driver ends its own sessions on that signal.
    // The control never reads a step pid and never signals one.
    driverStop: guard((opts = {}) => {
      if (!opts || opts.confirm !== true) return fail(400, 'confirm: true is required, because the driver ends its running sessions');
      const lock = readLock(root);
      if (!lock.exists || lock.pid === null || !lock.alive) return fail(409, 'no running driver holds the lock');
      if (lock.pid <= 1 || lock.pid === process.pid) return fail(409, 'the lock names a pid the console never signals');
      process.kill(lock.pid, 'SIGTERM');
      return reply(200, { ok: true, pid: lock.pid });
    }),

    // Writes plan/.initiative-queue/{name}/item.md, the file that initiative-queue.mjs reads.
    queueAdd: guard((opts = {}) => {
      const { step, name, destination, content } = opts || {};
      if (!STEP_N.test(String(step))) return fail(400, 'step must be 1 to 999');
      if (typeof name !== 'string' || !NAME.test(name) || name === '.' || name === '..') return fail(400, 'name must match [A-Za-z0-9._-], 1 to 80 characters');
      if (!destinationOk(destination)) return fail(400, 'destination must be a path under plan/, outside the driver folders, with no ..');
      if (typeof content !== 'string' || content.length === 0 || content.length > MAX_CONTENT || /\u0000/.test(content)) return fail(400, 'content must be 1 to 61440 characters');
      refuseLinks(root, QUEUE);
      const dir = join(root, QUEUE, name);
      if (existsSync(dir) || isLink(dir)) return fail(409, 'an item with that name exists');
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, 'item.md'), `# Queue item ${name}\n\n**Step:** ${step}\n**Destination:** ${destination}\n\n${content}\n`, { flag: 'wx' });
      return reply(200, { ok: true, name });
    }),

    // Runs "initiative-queue.mjs drain --step {n}".
    queueDrain: guard((step) => {
      if (!STEP_N.test(String(step))) return fail(400, 'step must be 1 to 999');
      const r = spawnSync(process.execPath, [QUEUE_SCRIPT, 'drain', '--step', String(step), '--root', root], { encoding: 'utf8' });
      if (r.status !== 0) return fail(409, clean(r.stderr || r.stdout || 'drain failed'));
      return reply(200, { ok: true, output: r.stdout.trim().split('\n').map((l) => clean(l)).join('\n') });
    }),
  };
}
