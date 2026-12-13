import express from "express";
import Redis from "ioredis";

// Token bucket: holds up to CAPACITY tokens. Each request takes one token.
// Tokens refill at one per REFILL_MS. A full bucket allows a burst of CAPACITY,
// then the sustained rate is CAPACITY tokens per (CAPACITY * REFILL_MS).
const CAPACITY = 5;
const REFILL_MS = 2_000; // 1 token every 2 s = 5 per 10 s sustained

const redis = new Redis(process.env.REDIS_URL ?? "redis://localhost:6379");

redis.on("error", (err) => {
  console.error("Redis error:", err);
});

// State per IP is a hash: tokens (float) and ts (last update, ms).
// The whole read-refill-take-write happens in one atomic Lua script.
// Returns {1, 0} when allowed, or {0, msUntilNextToken} when denied.
const BUCKET_SCRIPT = `
local capacity = tonumber(ARGV[1])
local refillMs = tonumber(ARGV[2])
local now = tonumber(ARGV[3])

local data = redis.call('HMGET', KEYS[1], 'tokens', 'ts')
local tokens = tonumber(data[1]) or capacity
local ts = tonumber(data[2]) or now

-- refill for the time elapsed since the last update, capped at capacity
tokens = math.min(capacity, tokens + (now - ts) / refillMs)

local allowed = 0
if tokens >= 1 then
  tokens = tokens - 1
  allowed = 1
end

redis.call('HSET', KEYS[1], 'tokens', tokens, 'ts', now)
-- after a full refill the key is no longer needed, so let it expire
redis.call('PEXPIRE', KEYS[1], math.ceil(capacity * refillMs))

local retryMs = 0
if allowed == 0 then
  retryMs = math.ceil((1 - tokens) * refillMs)
end
return {allowed, retryMs}
`;

const app = express();

app.use(async (req, res, next) => {
  const key = `rl:${req.ip}`;
  try {
    const [allowed, retryMs] = (await redis.eval(
      BUCKET_SCRIPT,
      1,
      key,
      CAPACITY,
      REFILL_MS,
      Date.now()
    )) as [number, number];

    if (allowed === 0) {
      res.setHeader("Retry-After", Math.max(1, Math.ceil(retryMs / 1000)));
      res.status(429).json({ error: "Too many requests" });
      return;
    }
    next();
  } catch (err) {
    next(err);
  }
});

app.get("/", (req, res) => {
  res.json({ ok: true, ip: req.ip });
});

app.listen(3001, () => {
  console.log(`Rate limiter (token bucket): capacity ${CAPACITY}, 1 token per ${REFILL_MS / 1000}s on http://localhost:3001`);
});
