#!/usr/bin/env node
// console.mjs - starts the optional local web console (0000641).
//
// Usage, run from the repository root:
//
//   node ravintio-zero/scripts/console.mjs [--root <dir>] [--port <n>] [--read-only]
//
// Arguments:
//   --root <dir>   The working tree that holds plan/. Defaults to the current directory.
//   --port <n>     The port to listen on. Defaults to 0, which picks a free port.
//   --read-only    Turn off every control. Each POST answers 403.
//
// The console listens on 127.0.0.1 only. It has no option for another address, and --host stops
// the start. Each start prints one line with a URL that holds a random token. Every request needs
// that token. Setup never installs or starts the console. Press Ctrl+C to stop it.
//
// What it shows: the driver, each step, the running step detail, a live log tail, events, the
// merge queue with each PR's CI state, and health. What it can do: request or cancel a pause,
// start or stop the driver, queue an item, and drain a step. It has no control to merge a PR,
// resume a step, prompt a step, or edit the tree. With no initiative it shows the run in
// plan/current/.
//
// Exit codes:
//   0  The console stopped on a signal.
//   1  A bad argument, a port in use, or --host.

import { resolve } from 'node:path';
import { createConsoleServer } from './console-server.mjs';

function usage(message) {
  process.stderr.write(`console: ${message}\n`);
  process.exit(1);
}

let root = process.cwd();
let port = 0;
let readOnly = false;
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--root' && i + 1 < argv.length) root = resolve(argv[++i]);
  else if (a === '--port' && i + 1 < argv.length) {
    const v = argv[++i];
    if (!/^[0-9]{1,5}$/.test(v) || Number(v) > 65535) usage(`bad port: ${v.slice(0, 20)}`);
    port = Number(v);
  } else if (a === '--read-only') readOnly = true;
  else if (a === '--host' || a.startsWith('--host=')) usage('--host is not supported. The console listens on 127.0.0.1 only.');
  else usage(`bad argument: ${a.slice(0, 40)}`);
}

const c = createConsoleServer(root, { readOnly });
try {
  const { url } = await c.listen(port);
  process.stdout.write(`Console: ${url}\n`);
  process.stdout.write(`Console: ${readOnly ? 'read-only, controls are off' : 'controls are on'}. Press Ctrl+C to stop.\n`);
} catch (e) {
  usage(`could not listen: ${String(e.message).slice(0, 120)}`);
}
for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, async () => {
    await c.close();
    process.exit(0);
  });
}
