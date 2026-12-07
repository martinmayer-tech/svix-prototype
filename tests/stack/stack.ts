// Helpers for tests that run against the live local stack (npm run stack:up).
import { spawn, type ChildProcess } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const root = fileURLToPath(new URL("../..", import.meta.url));

// Reads .env.local and lets the process environment win.
export function stackEnv(): Record<string, string> {
  const file = `${root}.env.local`;
  const fromFile = existsSync(file)
    ? Object.fromEntries(readFileSync(file, "utf8").split("\n").filter((l) => l.includes("=")).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]))
    : {};
  return { ...fromFile, ...(process.env as Record<string, string>) };
}

// Starts a workspace service with telemetry and resolves once its log holds the ready text.
export function startService(workspace: string, entry: string, ready: RegExp, env: Record<string, string>) {
  const child: ChildProcess = spawn(process.execPath, ["--import", "@svix-prototype/telemetry/register", entry], {
    cwd: `${root}src/${workspace}`,
    env,
    stdio: ["ignore", "pipe", "pipe"],
  });
  let out = "";
  const match = new Promise<RegExpMatchArray>((resolve, reject) => {
    const onData = (c: Buffer) => {
      out += c.toString();
      const m = out.match(ready);
      if (m) resolve(m);
    };
    child.stdout?.on("data", onData);
    child.stderr?.on("data", onData);
    child.once("exit", (code) => reject(new Error(`${workspace} exited with ${code}:\n${out.slice(-2000)}`)));
  });
  return { child, match, output: () => out };
}

export async function until<T>(read: () => Promise<T | undefined>, timeoutMs: number): Promise<T> {
  const end = Date.now() + timeoutMs;
  for (;;) {
    const value = await read();
    if (value !== undefined) return value;
    if (Date.now() > end) throw new Error(`timed out after ${timeoutMs} ms`);
    await new Promise((r) => setTimeout(r, 100));
  }
}
