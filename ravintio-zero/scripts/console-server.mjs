// console-server.mjs - the HTTP server of the local web console (0000641).
//
// The server binds to 127.0.0.1 and has no option for another address. Every request needs the
// token, in the "token" query parameter or the X-Console-Token header. Every request with an
// Origin header must come from the server's own origin, and every POST must carry one. A
// failed check answers 403 with no run data. A POST needs the JSON content type. The Host header
// must name 127.0.0.1 or localhost with the server's port, which blocks DNS rebinding.
//
// Routes (the page is served at /, the rest is JSON):
//   GET  /                      the static page
//   GET  /api/status            readStatus, with the read-only flag
//   GET  /api/step/{n}          readStep and readLog for one step
//   GET  /api/queue             readQueue with the PR states
//   GET  /api/health            readHealth
//   GET  /api/events            server-sent events: one snapshot at open, then one on each change
//   POST /api/pause, /api/pause/cancel, /api/driver/start, /api/driver/stop,
//        /api/queue, /api/queue/drain
// Any other path answers 404. There is no route to merge a PR, resume a step, prompt a step, or
// edit the tree.
//
// It has no dependencies beyond Node, console-read.mjs, and console-control.mjs.

import http from 'node:http';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readStatus, readStep, readLog, readQueue, readEvents, readHealth, createPrPoller } from './console-read.mjs';
import { createControls } from './console-control.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const MAX_BODY = 64 * 1024;
const HEALTH_MS = 30000;
const HEADERS = {
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'X-Frame-Options': 'DENY',
  'Content-Security-Policy': "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'",
};

function sameToken(given, token) {
  if (typeof given !== 'string') return false;
  const a = Buffer.from(given);
  const b = Buffer.from(token);
  return a.length === b.length && timingSafeEqual(a, b);
}

function send(res, status, body, type = 'application/json') {
  const text = typeof body === 'string' ? body : JSON.stringify(body);
  res.writeHead(status, { ...HEADERS, 'Content-Type': `${type}; charset=utf-8`, 'Content-Length': Buffer.byteLength(text) });
  res.end(text);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY) {
        reject(Object.assign(new Error('body too large'), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(text === '' ? {} : JSON.parse(text));
      } catch {
        reject(Object.assign(new Error('body is not JSON'), { status: 400 }));
      }
    });
    req.on('error', reject);
  });
}

/**
 * Creates the server. It does not listen until listen() runs.
 * Options: readOnly, token, prPoller, pollMs (the event interval), controls (for tests).
 */
export function createConsoleServer(root, { readOnly = false, token = randomBytes(24).toString('hex'), prPoller = null, pollMs = 2000, controls = null } = {}) {
  const poller = prPoller || createPrPoller(root);
  const ctl = controls || createControls(root, { readOnly });
  const clients = new Set();
  let port = 0;
  let timer = null;
  let healthAt = 0;
  let health = null;
  let lastSnapshot = '';

  async function snapshot() {
    await poller.get();
    if (health === null || Date.now() - healthAt > HEALTH_MS) {
      health = readHealth(root);
      healthAt = Date.now();
    }
    return { status: { ...readStatus(root), readOnly }, events: readEvents(root), queue: readQueue(root, poller), health };
  }

  async function tick(force = false) {
    if (clients.size === 0) return;
    const text = JSON.stringify(await snapshot());
    if (!force && text === lastSnapshot) return;
    lastSnapshot = text;
    for (const res of clients) res.write(`event: snapshot\ndata: ${text}\n\n`);
  }

  const routes = {
    'POST /api/pause': () => ctl.pause(),
    'POST /api/pause/cancel': () => ctl.cancelPause(),
    'POST /api/driver/start': () => ctl.driverStart(),
    'POST /api/driver/stop': (b) => ctl.driverStop(b),
    'POST /api/queue': (b) => ctl.queueAdd(b),
    'POST /api/queue/drain': (b) => ctl.queueDrain(b.step),
  };

  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, `http://127.0.0.1:${port}`);
      const given = url.searchParams.get('token') ?? req.headers['x-console-token'];
      const host = String(req.headers.host || '');
      const origin = req.headers.origin;
      const ownOrigins = [`http://127.0.0.1:${port}`, `http://localhost:${port}`];
      const denied =
        !sameToken(given, token) ||
        ![`127.0.0.1:${port}`, `localhost:${port}`].includes(host) ||
        (origin !== undefined && !ownOrigins.includes(origin)) ||
        (req.method === 'POST' && origin === undefined);
      if (denied) return send(res, 403, { error: 'forbidden' });

      if (req.method === 'GET') {
        if (url.pathname === '/') return send(res, 200, readFileSync(join(HERE, 'console-page.html'), 'utf8'), 'text/html');
        if (url.pathname === '/api/status') return send(res, 200, { ...readStatus(root), readOnly });
        if (url.pathname === '/api/queue') return send(res, 200, readQueue(root, poller));
        if (url.pathname === '/api/health') return send(res, 200, readHealth(root));
        const step = /^\/api\/step\/([1-9][0-9]{0,2})$/.exec(url.pathname);
        if (step) return send(res, 200, { ...readStep(root, step[1]), log: readLog(root, step[1]).lines });
        if (url.pathname === '/api/events') {
          res.writeHead(200, { ...HEADERS, 'Content-Type': 'text/event-stream; charset=utf-8', Connection: 'keep-alive' });
          clients.add(res);
          req.on('close', () => clients.delete(res));
          const text = JSON.stringify(await snapshot());
          lastSnapshot = text;
          res.write(`event: snapshot\ndata: ${text}\n\n`);
          return undefined;
        }
        return send(res, 404, { error: 'not found' });
      }

      if (req.method === 'POST') {
        const handler = routes[`POST ${url.pathname}`];
        if (!handler) return send(res, 404, { error: 'not found' });
        if (!/^application\/json\b/.test(String(req.headers['content-type'] || ''))) return send(res, 415, { error: 'content type must be application/json' });
        const body = await readBody(req);
        const r = await handler(body && typeof body === 'object' ? body : {});
        return send(res, r.status, r.body);
      }
      return send(res, 404, { error: 'not found' });
    } catch (e) {
      if (res.headersSent) {
        res.end();
        return undefined;
      }
      return send(res, e.status || 500, { error: e.status ? e.message : 'server error' });
    }
  });

  return {
    server,
    token,
    // Listens on 127.0.0.1 only. Port 0 picks a free port.
    listen(wanted = 0) {
      return new Promise((resolve, reject) => {
        server.once('error', reject);
        server.listen(wanted, '127.0.0.1', () => {
          port = server.address().port;
          timer = setInterval(() => tick().catch(() => {}), pollMs);
          timer.unref();
          resolve({ port, url: `http://127.0.0.1:${port}/?token=${token}` });
        });
      });
    },
    address: () => server.address(),
    tick,
    close() {
      clearInterval(timer);
      for (const res of clients) res.end();
      clients.clear();
      return new Promise((resolve) => {
        server.close(() => resolve());
        server.closeAllConnections?.();
      });
    },
  };
}
