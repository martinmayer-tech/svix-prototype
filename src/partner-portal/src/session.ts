// Signed session cookies and CSRF tokens (ADR-0007).
// A session value is `{partnerId}.{expiresAt}.{mac}`. A CSRF token is an HMAC of the session or pre-session value.
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "portal_session";
export const PRE_COOKIE = "portal_pre";
export const SESSION_SECONDS = 8 * 60 * 60;

function mac(secret: string, data: string): string {
  return createHmac("sha256", secret).update(data).digest("base64url");
}

// Compares in constant time by comparing digests of equal length.
export function same(a: string, b: string): boolean {
  const digest = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(digest(a), digest(b));
}

export function newSession(secret: string, partnerId: string, now = Date.now()): string {
  const body = `${partnerId}.${Math.floor(now / 1000) + SESSION_SECONDS}`;
  return `${body}.${mac(secret, `session|${body}`)}`;
}

// Returns the partner id of a valid, unexpired session, or undefined.
export function readSession(secret: string, value: string | undefined, now = Date.now()): string | undefined {
  if (!value) return undefined;
  const parts = value.split(".");
  if (parts.length !== 3) return undefined;
  const [partnerId, expires, given] = parts;
  if (!same(given, mac(secret, `session|${partnerId}.${expires}`))) return undefined;
  if (Number(expires) * 1000 < now) return undefined;
  return partnerId;
}

export function newPreSession(): string {
  return randomBytes(18).toString("base64url");
}

export function csrfToken(secret: string, bound: string): string {
  return mac(secret, `csrf|${bound}`);
}

export function csrfValid(secret: string, bound: string | undefined, token: unknown): boolean {
  if (!bound || typeof token !== "string" || token.length === 0) return false;
  return same(token, csrfToken(secret, bound));
}
