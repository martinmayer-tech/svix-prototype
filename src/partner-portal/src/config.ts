// Reads the portal settings from the environment. It never logs a password or a secret.
import type { PortalConfig } from "./app.ts";

// PORTAL_PASSWORD_PARTNER_A holds the password of partner `partner-a`.
export function passwordKey(partnerId: string) {
  return `PORTAL_PASSWORD_${partnerId.toUpperCase().replace(/[^A-Z0-9]/g, "_")}`;
}

export function configFromEnv(env: Record<string, string | undefined>): PortalConfig {
  const missing = (name: string) => new Error(`partner-portal: ${name} is not set. Run npm run stack:env.`);
  const list = env.PORTAL_PARTNERS?.trim();
  if (!list) throw missing("PORTAL_PARTNERS");
  const partners = list.split(",").map((item) => {
    const at = item.indexOf(":");
    const id = (at < 0 ? item : item.slice(0, at)).trim();
    const name = (at < 0 ? id : item.slice(at + 1)).trim();
    if (!/^[a-z0-9-]{1,40}$/.test(id)) throw new Error(`partner-portal: partner id "${id}" needs lower-case letters, digits, or hyphens`);
    const password = env[passwordKey(id)];
    if (!password) throw missing(passwordKey(id));
    if (password.length < 12) throw new Error(`partner-portal: ${passwordKey(id)} needs 12 characters or more`);
    return { id, name, password };
  });
  for (const name of ["PORTAL_SESSION_SECRET", "SVIX_SERVER_URL", "SVIX_API_TOKEN"]) if (!env[name]) throw missing(name);
  return {
    partners,
    sessionSecret: env.PORTAL_SESSION_SECRET!,
    svix: { serverUrl: env.SVIX_SERVER_URL!, token: env.SVIX_API_TOKEN! },
  };
}
