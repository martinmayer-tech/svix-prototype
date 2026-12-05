// Builds the Claude Code sandbox settings for a step session (0000621, ADR-0352).
//
// The driver and the probe script both import this module, so they pass the same --settings value.
// The sandbox is opt-in. Only RAVINTIO_STEP_SANDBOX=1 turns it on.
//
// The settings allow:
//   - network access to github.com, for git over HTTPS and SSH
//   - the SSH agent socket that SSH_AUTH_SOCK names
//   - writes to the folders the caller lists: the worktree, its git folder, the control folder,
//     and the step temp folder
// Nothing else is writable. A write elsewhere fails, and the step prompt tells the session to stop
// with a Blocked: line that names the path.

import { resolve } from 'node:path';

export const SANDBOX_HOSTS = ['github.com'];

// The sentence that a sandboxed step prompt gains (REQ-004).
export const SANDBOX_PROMPT =
  'If a write outside the allowed paths fails, stop with a Blocked: line that names the path. Never carry on with an empty path.';

// True only for the exact value 1.
export function sandboxEnabled(env = process.env) {
  return env.RAVINTIO_STEP_SANDBOX === '1';
}

// Returns the --settings JSON text. writeDirs lists the writable folders. env supplies SSH_AUTH_SOCK.
export function sandboxSettings(writeDirs, env = process.env) {
  const dirs = [...new Set(writeDirs.filter((d) => typeof d === 'string' && d !== '').map((d) => resolve(d)))];
  const socket = typeof env.SSH_AUTH_SOCK === 'string' ? env.SSH_AUTH_SOCK : '';
  return JSON.stringify({
    sandbox: {
      enabled: true,
      allowUnsandboxedCommands: false,
      filesystem: { allowWrite: dirs },
      network: { allowedDomains: [...SANDBOX_HOSTS], allowUnixSockets: socket === '' ? [] : [socket] },
    },
  });
}

// Adds the sandbox sentence to a prompt when the sandbox is on. A prompt with no sandbox is unchanged.
export function withSandboxPrompt(prompt, enabled) {
  return enabled ? `${prompt} ${SANDBOX_PROMPT}` : prompt;
}
