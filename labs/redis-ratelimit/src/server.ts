import express from "express";
import Redis from "ioredis";

const LIMIT = 5;
const WINDOW_MS = 10_000;

const redis = new Redis(process.env.REDIS_URL ?? "redis://localhost:6379");

redis.on("error", (err) => {
  console.error("Redis error:", err);
});

// Sliding window log. Each allowed request is stored as a member of a sorted set,
// scored by its timestamp. Everything runs in one atomic Lua script:
//   1. drop entries older than the window
//   2. if fewer than LIMIT remain, add this request and allow it
//   3. otherwise deny, and return when the oldest entry leaves the window
// Returns {1, 0} when allowed, or {0, oldestScoreMs} when denied.
const SLIDING_SCRIPT = `
local now = tonumber(ARGV[1])
local windowMs = tonumber(ARGV[2])
local limit = tonumber(ARGV[3])
local member = ARGV[4]

redis.call('ZREMRANGEBYSCORE', KEYS[1], 0, now - windowMs)

local count = redis.call('ZCARD', KEYS[1])
if count < limit then
  redis.call('ZADD', KEYS[1], now, member)
  redis.call('PEXPIRE', KEYS[1], windowMs)
  return {1, 0}
end

local oldest = redis.call('ZRANGE', KEYS[1], 0, 0, 'WITHSCORES')
return {0, oldest[2]}
`;

const app = express();

app.use(async (req, res, next) => {
  const key = `rl:${req.ip}`;
  const now = Date.now();
  // Unique member per request, so two requests in the same millisecond both count.
  const member = `${now}-${Math.random().toString(36).slice(2)}`;
  try {
    const [allowed, oldestScore] = (await redis.eval(
      SLIDING_SCRIPT,
      1,
      key,
      now,
      WINDOW_MS,
      LIMIT,
      member
    )) as [number, string];

    if (allowed === 0) {
      const retryMs = Number(oldestScore) + WINDOW_MS - now;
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
  console.log(`Rate limiter (sliding window): ${LIMIT} req / ${WINDOW_MS / 1000}s per IP on http://localhost:3001`);
});
