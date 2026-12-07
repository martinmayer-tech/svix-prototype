// Endpoint and event type pages (0000005 REQ-002, REQ-003).
import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { metrics } from "@opentelemetry/api";
import { html } from "./html.ts";
import { page } from "./app.ts";
import type { AuthMode, NewEndpoint, PortalSvix } from "./svix-client.ts";

const AUTH_MODES: { value: AuthMode; label: string; hint: string }[] = [
  { value: "none", label: "None", hint: "Svix signs every request. Your endpoint checks the signature." },
  { value: "bearer", label: "Bearer token", hint: "Svix sends Authorization: Bearer {token}." },
  { value: "api-key", label: "API key", hint: "Svix sends X-Api-Key: {key}." },
  { value: "basic", label: "Basic", hint: "Svix sends Authorization: Basic with user:password." },
];

// Svix message status codes.
const STATUS: Record<number, string> = { 0: "Succeeded", 1: "Pending", 2: "Failed", 3: "Sending" };

const created = metrics.getMeter("partner-portal").createCounter("portal.endpoints.created", {
  description: "Endpoints that partners created in the portal, by auth option.",
});

type Form = Partial<Record<"url" | "description" | "authMode" | "credential", string>> & { eventTypes?: string | string[] };

// Checks the form against the live event types. Returns the input, or the list of problems.
export function validate(form: Form, known: string[]): { input?: NewEndpoint; errors: string[] } {
  const errors: string[] = [];
  const url = String(form.url ?? "").trim();
  let parsed: URL | undefined;
  try { parsed = new URL(url); } catch { /* reported below */ }
  if (!parsed || !["http:", "https:"].includes(parsed.protocol)) errors.push("Enter a URL that starts with http:// or https://.");
  const eventTypes = [form.eventTypes ?? []].flat().map(String);
  if (eventTypes.length === 0) errors.push("Pick at least one event type.");
  const unknown = eventTypes.filter((t) => !known.includes(t));
  if (unknown.length) errors.push(`Unknown event type: ${unknown.join(", ")}.`);
  const authMode = String(form.authMode ?? "none") as AuthMode;
  const credential = String(form.credential ?? "");
  if (!AUTH_MODES.some((m) => m.value === authMode)) errors.push("Pick an auth option from the list.");
  else if (authMode !== "none" && credential === "") errors.push("Enter the credential for the auth option.");
  else if (authMode === "basic" && !/^[^:]+:.+$/.test(credential)) errors.push("Enter the Basic credential as user:password.");
  const description = String(form.description ?? "").trim().slice(0, 200);
  return errors.length ? { errors } : { input: { url, description, eventTypes, authMode, credential }, errors };
}

export async function endpointRoutes(app: FastifyInstance, opts: { svix: PortalSvix }) {
  const { svix } = opts;

  const newForm = async (req: FastifyRequest, reply: FastifyReply, form: Form = {}, errors: string[] = []) => {
    const types = await svix.eventTypes();
    const picked = new Set([form.eventTypes ?? []].flat());
    const mode = form.authMode ?? "bearer";
    return page(reply, req, "Add an endpoint", html`
      ${errors.length ? html`<div class="error" role="alert"><p>Fix these problems:</p><ul>${errors.map((e) => html`<li>${e}</li>`)}</ul></div>` : ""}
      <form method="post" action="/endpoints" class="stack">
        <input type="hidden" name="csrf" value="${req.csrf}">
        <div>
          <label for="url">Endpoint URL</label>
          <input id="url" name="url" type="url" required value="${form.url ?? ""}" placeholder="https://partner.example/webhooks/svix">
        </div>
        <div>
          <label for="description">Description</label>
          <input id="description" name="description" maxlength="200" value="${form.description ?? ""}">
        </div>
        <fieldset>
          <legend>Event types</legend>
          ${types.map((t) => html`<div class="choice">
              <input type="checkbox" id="et-${t.name}" name="eventTypes" value="${t.name}"${picked.has(t.name) ? html` checked` : ""}>
              <label for="et-${t.name}">${t.name}</label> <span class="hint">${t.description}</span>
            </div>`)}
        </fieldset>
        <fieldset>
          <legend>Auth option</legend>
          ${AUTH_MODES.map((m) => html`<div class="choice">
              <input type="radio" id="auth-${m.value}" name="authMode" value="${m.value}"${mode === m.value ? html` checked` : ""}>
              <label for="auth-${m.value}">${m.label}</label> <span class="hint">${m.hint}</span>
            </div>`)}
        </fieldset>
        <div>
          <label for="credential">Credential</label>
          <input id="credential" name="credential" type="password" autocomplete="off" aria-describedby="credential-hint">
          <p id="credential-hint" class="hint">The token, the key, or user:password. Leave it empty for None. Svix stores it, and the portal never shows it again.</p>
        </div>
        <div><button type="submit">Add the endpoint</button></div>
      </form>`, errors.length ? 400 : 200);
  };

  app.get("/endpoints", async (req, reply) => {
    const partner = req.partner!;
    const list = await svix.endpoints(partner.id);
    const rows = list.map((e) => html`<tr>
        <td><a href="/endpoints/${e.id}">${e.url}</a></td>
        <td>${(e.eventTypes ?? []).join(", ") || "All event types"}</td>
        <td>${e.metadata?.authMode ?? "none"}</td>
      </tr>`);
    return page(reply, req, "Endpoints", html`
      <p>Signed in as ${partner.name}. Svix sends each event you pick to each endpoint here.</p>
      <p><a class="button" href="/endpoints/new">Add an endpoint</a></p>
      ${list.length === 0
        ? html`<p>No endpoints yet.</p>`
        : html`<table>
            <caption class="hint">Your webhook endpoints</caption>
            <thead><tr><th scope="col">URL</th><th scope="col">Event types</th><th scope="col">Auth option</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>`}`);
  });

  app.get("/endpoints/new", async (req, reply) => newForm(req, reply));

  app.post<{ Body: Form }>("/endpoints", async (req, reply) => {
    const partner = req.partner!;
    const known = (await svix.eventTypes()).map((t) => t.name);
    const { input, errors } = validate(req.body, known);
    if (!input) return newForm(req, reply, req.body, errors);
    const endpoint = await svix.createEndpoint(partner.id, input);
    created.add(1, { "auth.mode": input.authMode });
    req.log.info({ partner: partner.id, endpoint: endpoint.id, authMode: input.authMode }, "portal endpoint created");
    return reply.redirect(`/endpoints/${encodeURIComponent(endpoint.id)}`, 303);
  });

  app.get<{ Params: { id: string } }>("/endpoints/:id", async (req, reply) => {
    const found = await svix.endpoint(req.partner!.id, req.params.id);
    if (!found) return reply.callNotFound();
    const { endpoint, secret, attempts } = found;
    return page(reply, req, "Endpoint", html`
      <dl>
        <dt>URL</dt><dd>${endpoint.url}</dd>
        <dt>Description</dt><dd>${endpoint.description || "None"}</dd>
        <dt>Event types</dt><dd>${(endpoint.eventTypes ?? []).join(", ") || "All event types"}</dd>
        <dt>Auth option</dt><dd>${endpoint.metadata?.authMode ?? "none"}</dd>
        <dt>Signing secret</dt><dd><code class="secret" data-testid="signing-secret">${secret}</code></dd>
      </dl>
      <p class="hint">Check the svix-signature header with the signing secret. The receiver guide shows how.</p>
      <h2>Recent attempts</h2>
      ${attempts.length === 0
        ? html`<p>No attempts yet.</p>`
        : html`<table>
            <caption class="hint">The last 20 delivery attempts, newest first</caption>
            <thead><tr><th scope="col">Time</th><th scope="col">Message</th><th scope="col">Result</th><th scope="col">HTTP status</th></tr></thead>
            <tbody>${attempts.map((a) => html`<tr>
                <td>${new Date(a.timestamp).toISOString()}</td>
                <td><code>${a.msgId}</code></td>
                <td>${STATUS[a.status as number] ?? String(a.status)}</td>
                <td>${a.responseStatusCode}</td>
              </tr>`)}</tbody>
          </table>`}
      <form method="post" action="/endpoints/${endpoint.id}/delete" class="stack">
        <input type="hidden" name="csrf" value="${req.csrf}">
        <div><button type="submit" class="danger">Delete this endpoint</button></div>
      </form>`);
  });

  app.post<{ Params: { id: string } }>("/endpoints/:id/delete", async (req, reply) => {
    const ok = await svix.deleteEndpoint(req.partner!.id, req.params.id);
    if (!ok) return reply.callNotFound();
    req.log.info({ partner: req.partner!.id, endpoint: req.params.id }, "portal endpoint deleted");
    return reply.redirect("/endpoints", 303);
  });

  app.get("/event-types", async (req, reply) => {
    const types = await svix.eventTypes();
    return page(reply, req, "Event types", html`
      <p>Each event type has its own payload shape. Your endpoint receives the JSON below as the request body.</p>
      ${types.map((t) => html`<section aria-labelledby="et-${t.name}">
          <h2 id="et-${t.name}">${t.name}</h2>
          <p>${t.description}</p>
          <details><summary>Payload schema, version 1</summary><pre>${JSON.stringify(t.schemas?.["1"] ?? {}, null, 2)}</pre></details>
        </section>`)}`);
  });
}
