import express from "express";
import Redis from "ioredis";

const LIMIT = 5;
const WINDOW_MS = 10_000;

const redis = new Redis(process.env.REDIS_URL ?? "redis://localhost:6379");

redis.on("error", (err) => {
  console.error("Redis error:", err);
});

// INCR and the expiry run as one atomic script, so a crash cannot leave a counter
// without a TTL. The PTTL check also repairs keys left without a TTL by older code.
const HIT_SCRIPT = `
local n = redis.call('INCR', KEYS[1])
if redis.call('PTTL', KEYS[1]) == -1 then
  redis.call('PEXPIRE', KEYS[1], ARGV[1])
end
return n
`;

const app = express();

app.use(async (req, res, next) => {
  const key = `rl:${req.ip}`;
  try {
    const count = Number(await redis.eval(HIT_SCRIPT, 1, key, WINDOW_MS));
    res.setHeader("X-RateLimit-Limit", LIMIT);
    res.setHeader("X-RateLimit-Remaining", Math.max(0, LIMIT - count));

    if (count > LIMIT) {
      const ttlMs = await redis.pttl(key);
      res.setHeader("Retry-After", Math.ceil(ttlMs / 1000));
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
  console.log(`Rate limiter: ${LIMIT} req / ${WINDOW_MS / 1000}s per IP on http://localhost:3001`);
});
