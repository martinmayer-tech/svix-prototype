// Endpoint and event type pages (0000005 REQ-002, REQ-003).
import type { FastifyInstance } from "fastify";
import { metrics } from "@opentelemetry/api";
import { html } from "./html.ts";
import { page } from "./app.ts";
import type { PortalSvix } from "./svix-client.ts";

export async function endpointRoutes(app: FastifyInstance, opts: { svix: PortalSvix }) {
  const { svix } = opts;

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
