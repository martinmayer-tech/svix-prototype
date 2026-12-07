// The portal's Svix calls. Each call names the partner's app by uid, so a partner reaches only their own data.
import { Svix, ApiException } from "svix";

export type AuthMode = "none" | "bearer" | "api-key" | "basic";

export interface NewEndpoint {
  url: string;
  description: string;
  eventTypes: string[];
  authMode: AuthMode;
  // The token, the key, or `user:password`. Empty for `none`.
  credential: string;
}

export function authHeader(mode: AuthMode, credential: string): Record<string, string> {
  switch (mode) {
    case "none": return {};
    case "bearer": return { Authorization: `Bearer ${credential}` };
    case "api-key": return { "X-Api-Key": credential };
    case "basic": return { Authorization: `Basic ${Buffer.from(credential).toString("base64")}` };
  }
}

export class PortalSvix {
  #svix: Svix;

  constructor(opts: { serverUrl: string; token: string }) {
    this.#svix = new Svix(opts.token, { serverUrl: opts.serverUrl });
  }

  ensureApp(partnerId: string, name: string) {
    return this.#svix.application.getOrCreate({ uid: partnerId, name });
  }

  async endpoints(partnerId: string) {
    return (await this.#svix.endpoint.list(partnerId, { limit: 100 })).data;
  }

  // Returns undefined when the endpoint is not in this partner's app.
  async endpoint(partnerId: string, endpointId: string) {
    try {
      const endpoint = await this.#svix.endpoint.get(partnerId, endpointId);
      const secret = (await this.#svix.endpoint.getSecret(partnerId, endpointId)).key;
      const attempts = (await this.#svix.messageAttempt.listByEndpoint(partnerId, endpointId, { limit: 20 })).data;
      return { endpoint, secret, attempts };
    } catch (err) {
      if (err instanceof ApiException && (err.code === 404 || err.code === 422)) return undefined;
      throw err;
    }
  }

  async createEndpoint(partnerId: string, input: NewEndpoint) {
    const endpoint = await this.#svix.endpoint.create(partnerId, {
      url: input.url,
      description: input.description,
      eventTypes: input.eventTypes,
      metadata: { authMode: input.authMode },
    });
    const headers = authHeader(input.authMode, input.credential);
    if (Object.keys(headers).length) await this.#svix.endpoint.setHeaders(partnerId, endpoint.id, { headers });
    return endpoint;
  }

  // Returns false when the endpoint is not in this partner's app.
  async deleteEndpoint(partnerId: string, endpointId: string): Promise<boolean> {
    try {
      await this.#svix.endpoint.delete(partnerId, endpointId);
      return true;
    } catch (err) {
      if (err instanceof ApiException && (err.code === 404 || err.code === 422)) return false;
      throw err;
    }
  }

  async eventTypes() {
    return (await this.#svix.eventType.list({ limit: 100, withContent: true })).data;
  }
}
