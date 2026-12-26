// The contract between gateway and API: which headers carry the identity,
// what gets signed, and when the API accepts it.
import { createHmac, timingSafeEqual } from "node:crypto";

export const USER_HEADER = "x-legacy-user-id";
export const TIMESTAMP_HEADER = "x-identity-timestamp";
export const SIGNATURE_HEADER = "x-identity-signature";

export const MAX_AGE_SECONDS = 60;

// The "." keeps the two fields apart: without it, user 1 + time 23... and
// user 12 + time 3... would sign the same string.
function hmac(userId: string, timestamp: string, secret: string): Buffer {
  return createHmac("sha256", secret).update(`${userId}.${timestamp}`).digest();
}

export const nowSeconds = () => Math.floor(Date.now() / 1000);

export function signIdentity(userId: string, secret: string, timestamp = nowSeconds()) {
  return {
    [USER_HEADER]: userId,
    [TIMESTAMP_HEADER]: String(timestamp),
    [SIGNATURE_HEADER]: hmac(userId, String(timestamp), secret).toString("hex"),
  };
}

export type Rejection = "missing_identity" | "malformed_identity" | "bad_signature" | "stale_timestamp";

export type Verification = { ok: true; userId: string } | { ok: false; error: Rejection };

export function verifyIdentity(
  headers: Record<string, string | string[] | undefined>,
  secret: string,
  now = nowSeconds()
): Verification {
  const userId = headers[USER_HEADER];
  const timestamp = headers[TIMESTAMP_HEADER];
  const signature = headers[SIGNATURE_HEADER];

  if (typeof userId !== "string" || typeof timestamp !== "string" || typeof signature !== "string") {
    return { ok: false, error: "missing_identity" };
  }
  if (!/^\d+$/.test(userId) || !/^\d+$/.test(timestamp) || !/^[0-9a-f]{64}$/.test(signature)) {
    return { ok: false, error: "malformed_identity" };
  }

  // Constant-time compare, so response timing doesn't reveal how much matched.
  if (!timingSafeEqual(Buffer.from(signature, "hex"), hmac(userId, timestamp, secret))) {
    return { ok: false, error: "bad_signature" };
  }

  // Checked after the signature, so the timestamp is known to be the gateway's.
  if (Math.abs(now - Number(timestamp)) > MAX_AGE_SECONDS) {
    return { ok: false, error: "stale_timestamp" };
  }

  return { ok: true, userId };
}
