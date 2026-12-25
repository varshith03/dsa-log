import express from "express";
import Redis from "ioredis";
import { randomUUID } from "node:crypto";

const PORT = 3010;
const CACHE_KEY = "user:1";
const LOCK_KEY = "lock:user:1";
const CACHE_TTL_S = 10;   // cache lifetime (seconds)
const LOCK_TTL_MS = 2000; // lock expires even if its holder crashes

const redis = new Redis("redis://localhost:6379");
redis.on("error", (err) => console.error("Redis error:", err));

// Fake database. Counts every call so we can see how many reach it.
let dbHits = 0;
async function slowDbQuery() {
  dbHits++;
  await new Promise((resolve) => setTimeout(resolve, 500));
  return { id: 1, name: "Varshith", fetchedAt: new Date().toISOString() };
}

// Delete the lock only if we still own it. Without this check, a slow request
// could delete a lock that already expired and was taken by someone else.
const RELEASE_LOCK = `
if redis.call('GET', KEYS[1]) == ARGV[1] then
  return redis.call('DEL', KEYS[1])
end
return 0
`;

const app = express();

// Route 1: plain cache-aside. When the key is cold, every concurrent request
// misses and calls the database. This is the stampede.
app.get("/naive", async (_req, res) => {
  const cached = await redis.get(CACHE_KEY);
  if (cached) {
    res.json({ source: "cache", data: JSON.parse(cached) });
    return;
  }
  const data = await slowDbQuery();
  await redis.set(CACHE_KEY, JSON.stringify(data), "EX", CACHE_TTL_S);
  res.json({ source: "db", data });
});

// Route 2: same cache-aside, but only one request rebuilds the cache.
// The others wait and read the cache when it is filled.
app.get("/locked", async (_req, res) => {
  const deadline = Date.now() + 3000;

  while (Date.now() < deadline) {
    const cached = await redis.get(CACHE_KEY);
    if (cached) {
      res.json({ source: "cache", data: JSON.parse(cached) });
      return;
    }

    // SET NX PX: set only if the key does not exist, and auto-delete after LOCK_TTL_MS.
    // Only one request gets "OK". The others get null.
    const token = randomUUID();
    const gotLock = await redis.set(LOCK_KEY, token, "PX", LOCK_TTL_MS, "NX");

    if (gotLock === "OK") {
      try {
        // Double-check: another request may have filled the cache while we waited for the lock.
        const filled = await redis.get(CACHE_KEY);
        if (filled) {
          res.json({ source: "cache-after-lock", data: JSON.parse(filled) });
          return;
        }
        const data = await slowDbQuery();
        await redis.set(CACHE_KEY, JSON.stringify(data), "EX", CACHE_TTL_S);
        res.json({ source: "db", data });
        return;
      } finally {
        await redis.eval(RELEASE_LOCK, 1, LOCK_KEY, token);
      }
    }

    // Someone else holds the lock and is rebuilding the cache. Wait briefly and check again.
    await new Promise((resolve) => setTimeout(resolve, 50));
  }

  res.status(503).json({ error: "timed out waiting for cache" });
});

app.get("/stats", (_req, res) => {
  res.json({ dbHits });
});

// Clear the cache, the lock and the counter before each test run.
app.post("/reset", async (_req, res) => {
  dbHits = 0;
  await redis.del(CACHE_KEY, LOCK_KEY);
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Stampede lab on http://localhost:${PORT}  (/naive, /locked, /stats, POST /reset)`);
});
