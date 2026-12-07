// Builds the partner portal (0000005, ADR-0007): server-rendered pages over the Svix API, with no client script.
import { readFileSync } from "node:fs";
import Fastify, { type FastifyReply, type FastifyRequest } from "fastify";
import cookie from "@fastify/cookie";
import formbody from "@fastify/formbody";
import { html, layout, type Html } from "./html.ts";
import { PortalSvix } from "./svix-client.ts";
import {
  SESSION_COOKIE, PRE_COOKIE, SESSION_SECONDS, newSession, readSession, newPreSession, csrfToken, csrfValid, same,
} from "./session.ts";
import { endpointRoutes } from "./endpoints.ts";

export interface Partner {
  id: string;
  name: string;
  password: string;
}

export interface PortalConfig {
  partners: Partner[];
  sessionSecret: string;
  svix: { serverUrl: string; token: string };
}

declare module "fastify" {
  interface FastifyRequest {
    partner?: { id: string; name: string };
    csrf: string;
  }
}

const css = readFileSync(new URL("../static/portal.css", import.meta.url), "utf8");
const CSP = "default-src 'none'; style-src 'self'; img-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'";
const PUBLIC = new Set(["/login", "/health", "/static/portal.css"]);

export function page(reply: FastifyReply, req: FastifyRequest, title: string, body: Html, status = 200) {
  return reply.code(status).type("text/html; charset=utf-8").send(layout({ title, partner: req.partner, csrf: req.csrf }, body));
}

export async function buildApp(config: PortalConfig, opts: { logger?: boolean } = {}) {
  if (config.sessionSecret.length < 32) throw new Error("PORTAL_SESSION_SECRET needs 32 characters or more");
  const app = Fastify({ logger: opts.logger ?? false });
  const svix = new PortalSvix(config.svix);
  const partners = new Map(config.partners.map((p) => [p.id, p]));
  const secure = false; // The portal runs on http://localhost in this prototype.

  await app.register(cookie);
  await app.register(formbody);

  app.addHook("onSend", async (_req, reply) => {
    reply.header("content-security-policy", CSP);
    reply.header("x-content-type-options", "nosniff");
    reply.header("referrer-policy", "no-referrer");
    reply.header("cache-control", "no-store");
  });

  // Reads the session, issues a pre-session for the sign-in form, and checks CSRF on every POST.
  app.addHook("preHandler", async (req, reply) => {
    const partnerId = readSession(config.sessionSecret, req.cookies[SESSION_COOKIE]);
    const partner = partnerId ? partners.get(partnerId) : undefined;
    if (partner) req.partner = { id: partner.id, name: partner.name };

    let bound = partner ? req.cookies[SESSION_COOKIE] : req.cookies[PRE_COOKIE];
    if (!partner && !bound) {
      bound = newPreSession();
      reply.setCookie(PRE_COOKIE, bound, { path: "/", httpOnly: true, sameSite: "strict", secure });
    }
    req.csrf = csrfToken(config.sessionSecret, bound ?? "");

    const path = req.url.split("?")[0];
    if (req.method === "POST" && !csrfValid(config.sessionSecret, bound, (req.body as Record<string, unknown> | undefined)?.csrf)) {
      return reply.code(403).type("text/plain; charset=utf-8").send("The form expired. Go back, reload the page, and try again.");
    }
    if (!partner && !PUBLIC.has(path)) return reply.redirect("/login", 302);
  });

  app.get("/health", async () => ({ status: "ok" }));
  app.get("/static/portal.css", async (_req, reply) => reply.type("text/css; charset=utf-8").send(css));
  app.get("/", async (_req, reply) => reply.redirect("/endpoints", 302));

  const loginForm = (req: FastifyRequest, error?: string) => html`
    ${error ? html`<p class="error" role="alert">${error}</p>` : ""}
    <form method="post" action="/login" class="stack">
      <input type="hidden" name="csrf" value="${req.csrf}">
      <div>
        <label for="partner">Partner</label>
        <select id="partner" name="partner" autocomplete="username">
          ${config.partners.map((p) => html`<option value="${p.id}">${p.name}</option>`)}
        </select>
      </div>
      <div>
        <label for="password">Password</label>
        <input id="password" name="password" type="password" autocomplete="current-password" required>
      </div>
      <div><button type="submit">Sign in</button></div>
    </form>`;

  app.get("/login", async (req, reply) => {
    if (req.partner) return reply.redirect("/endpoints", 302);
    return page(reply, req, "Sign in", loginForm(req));
  });

  app.post<{ Body: { partner?: string; password?: string } }>("/login", async (req, reply) => {
    const partner = partners.get(String(req.body.partner ?? ""));
    // Compare against a fixed string when the partner is unknown, so timing does not reveal the ids.
    const ok = same(String(req.body.password ?? ""), partner?.password ?? "\0no-partner") && partner !== undefined;
    if (!ok || !partner) {
      req.log.warn({ partner: req.body.partner }, "portal sign-in refused");
      return page(reply, req, "Sign in", loginForm(req, "The partner and password did not match."), 401);
    }
    await svix.ensureApp(partner.id, partner.name);
    reply.setCookie(SESSION_COOKIE, newSession(config.sessionSecret, partner.id), {
      path: "/", httpOnly: true, sameSite: "strict", secure, maxAge: SESSION_SECONDS,
    });
    reply.clearCookie(PRE_COOKIE, { path: "/" });
    req.log.info({ partner: partner.id }, "portal sign-in");
    return reply.redirect("/endpoints", 303);
  });

  app.post("/logout", async (_req, reply) => {
    reply.clearCookie(SESSION_COOKIE, { path: "/" });
    return reply.redirect("/login", 303);
  });

  await app.register(endpointRoutes, { svix });

  app.setNotFoundHandler((req, reply) => page(reply, req, "Page not found", html`<p>No page lives at this address.</p>`, 404));
  app.setErrorHandler((err, req, reply) => {
    req.log.error({ err }, "portal error");
    return page(reply, req, "Something went wrong", html`<p>The portal could not finish the request. Try again in a moment.</p>`, 500);
  });
  return app;
}
