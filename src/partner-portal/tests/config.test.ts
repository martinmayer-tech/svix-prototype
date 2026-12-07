// The portal reads its partners and secrets from the environment (feature 0000005, REQ-001).
import { test } from "node:test";
import assert from "node:assert/strict";
import { configFromEnv, passwordKey } from "../src/config.ts";

const base = {
  PORTAL_PARTNERS: "partner-a:Partner A, partner-b:Partner B",
  PORTAL_PASSWORD_PARTNER_A: "pass-a-123456",
  PORTAL_PASSWORD_PARTNER_B: "pass-b-123456",
  PORTAL_SESSION_SECRET: "s".repeat(64),
  SVIX_SERVER_URL: "http://127.0.0.1:8071",
  SVIX_API_TOKEN: "token",
};

test("REQ-001: the portal reads each partner and its password", () => {
  const config = configFromEnv(base);
  assert.deepEqual(config.partners, [
    { id: "partner-a", name: "Partner A", password: "pass-a-123456" },
    { id: "partner-b", name: "Partner B", password: "pass-b-123456" },
  ]);
  assert.equal(config.svix.serverUrl, "http://127.0.0.1:8071");
  assert.equal(passwordKey("e2e-1a2b"), "PORTAL_PASSWORD_E2E_1A2B");
});

test("REQ-001: the portal refuses missing or weak settings without printing a secret", () => {
  assert.throws(() => configFromEnv({ ...base, PORTAL_PARTNERS: "" }), /PORTAL_PARTNERS is not set/);
  assert.throws(() => configFromEnv({ ...base, PORTAL_PASSWORD_PARTNER_B: undefined }), /PORTAL_PASSWORD_PARTNER_B is not set/);
  assert.throws(() => configFromEnv({ ...base, PORTAL_PASSWORD_PARTNER_A: "short" }), (err: Error) => /12 characters/.test(err.message) && !err.message.includes("short"));
  assert.throws(() => configFromEnv({ ...base, PORTAL_PARTNERS: "Bad Id:X" }), /partner id/);
  assert.throws(() => configFromEnv({ ...base, SVIX_API_TOKEN: undefined }), /SVIX_API_TOKEN is not set/);
});
