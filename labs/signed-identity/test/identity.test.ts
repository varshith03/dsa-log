import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, describe, it, type TestContext } from "node:test";
import type { Express } from "express";
import { createApi } from "../src/api";
import { createGateway } from "../src/gateway";
import { MAX_AGE_SECONDS, SIGNATURE_HEADER, USER_HEADER, nowSeconds, signIdentity } from "../src/identity";

const secret = randomBytes(32).toString("hex");
const servers: Server[] = [];
let apiUrl: string;
let gatewayUrl: string;

function listen(app: Express): Promise<string> {
  return new Promise((resolve) => {
    const server = app.listen(0, "127.0.0.1", () => {
      resolve(`http://127.0.0.1:${(server.address() as AddressInfo).port}`);
    });
    servers.push(server);
  });
}

// GET /me, printing what came back so the test output shows the real response.
async function getMe(t: TestContext, base: string, headers: Record<string, string>) {
  const res = await fetch(`${base}/me`, { headers });
  const body = await res.json();
  t.diagnostic(`${res.status} ${JSON.stringify(body)}`);
  return { status: res.status, body };
}

before(async () => {
  apiUrl = await listen(createApi(secret));
  gatewayUrl = await listen(createGateway(secret, apiUrl));
});

after(() => {
  for (const server of servers) server.close();
});

describe("API rejects", () => {
  it("a forged x-legacy-user-id with no signature", async (t) => {
    const res = await getMe(t, apiUrl, { [USER_HEADER]: "9999" });
    assert.deepEqual(res, { status: 401, body: { error: "missing_identity" } });
  });

  it("a forged x-legacy-user-id swapped into another user's signed headers", async (t) => {
    const headers = { ...signIdentity("1001", secret), [USER_HEADER]: "9999" };
    const res = await getMe(t, apiUrl, headers);
    assert.deepEqual(res, { status: 401, body: { error: "bad_signature" } });
  });

  it("a bad signature (signed with the wrong secret)", async (t) => {
    const res = await getMe(t, apiUrl, signIdentity("1001", "not-the-secret"));
    assert.deepEqual(res, { status: 401, body: { error: "bad_signature" } });
  });

  it("a bad signature (not a SHA-256 hex string)", async (t) => {
    const headers = { ...signIdentity("1001", secret), [SIGNATURE_HEADER]: "abc" };
    const res = await getMe(t, apiUrl, headers);
    assert.deepEqual(res, { status: 401, body: { error: "malformed_identity" } });
  });

  it("a stale timestamp, even with a valid signature", async (t) => {
    const old = nowSeconds() - MAX_AGE_SECONDS - 30;
    const res = await getMe(t, apiUrl, signIdentity("1001", secret, old));
    assert.deepEqual(res, { status: 401, body: { error: "stale_timestamp" } });
  });
});

describe("through the gateway", () => {
  it("accepts a logged-in user", async (t) => {
    const res = await getMe(t, gatewayUrl, { authorization: "Bearer demo-token-alice" });
    assert.deepEqual(res, { status: 200, body: { userId: "1001" } });
  });

  it("ignores a client-supplied x-legacy-user-id", async (t) => {
    const res = await getMe(t, gatewayUrl, {
      authorization: "Bearer demo-token-alice",
      [USER_HEADER]: "9999",
    });
    assert.deepEqual(res, { status: 200, body: { userId: "1001" } });
  });
});
