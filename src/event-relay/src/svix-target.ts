// Calls the Svix API through the official svix SDK (ADR-0005).
import { Svix, ApiException } from "svix";
import { eventTypes } from "@svix-prototype/core-api/events";

export interface SvixMessage {
  eventType: string;
  eventId: string;
  payload: Record<string, unknown>;
}

export class SvixTarget {
  #svix: Svix;

  constructor(opts: { serverUrl: string; token: string }) {
    this.#svix = new Svix(opts.token, { serverUrl: opts.serverUrl });
  }

  // Creates each event type with its schema, or updates it when it exists.
  async registerEventTypes(): Promise<void> {
    for (const [name, def] of Object.entries(eventTypes)) {
      await this.#svix.eventType.upsert(name, { description: def.description, schemas: { "1": def.schema } });
    }
  }

  // Lists every application id, page by page.
  async applicationIds(): Promise<string[]> {
    const ids: string[] = [];
    let iterator: string | null | undefined;
    for (;;) {
      const page = await this.#svix.application.list({ iterator, limit: 100 });
      ids.push(...page.data.map((a) => a.id));
      if (page.done) return ids;
      iterator = page.iterator;
    }
  }

  // Sends one message. A 409 means Svix holds this event id already, so it counts as sent.
  async send(appId: string, message: SvixMessage): Promise<void> {
    try {
      await this.#svix.message.create(appId, message);
    } catch (err) {
      if (err instanceof ApiException && err.code === 409) return;
      throw err;
    }
  }
}
