# redis-cache: cache-aside with TTL (ioredis)
`GET /user` reads `user:1` from Redis first; on a miss it calls a mock 500 ms slow function and stores the result with `EX 10` (10 s TTL).
Latency over 13 requests: MISS avg **505.23 ms** (4 requests), HIT avg **1.44 ms** (9 requests), roughly 350x faster on a hit.
Expiry: after a MISS the key lives 10 s, so the next request is a MISS again. The log below shows the cycle (MISS, then HITs, then MISS again).

**Proof** (`npm run dev`, requests via `curl localhost:3000/user`):
```
Cache: MISS | Latency: 508.4ms
Cache: HIT | Latency: 1.71ms
Cache: MISS | Latency: 504.59ms
Cache: HIT | Latency: 2.26ms
Cache: HIT | Latency: 1.39ms
Cache: HIT | Latency: 0.64ms
Cache: MISS | Latency: 503.2ms
Cache: HIT | Latency: 0.74ms
Cache: HIT | Latency: 0.99ms
Cache: HIT | Latency: 0.53ms
Cache: HIT | Latency: 2.99ms
Cache: HIT | Latency: 1.72ms
Cache: MISS | Latency: 504.72ms
```

## Stampede: 50 parallel requests on a cold key

`src/stampede.ts` serves two routes on port 3010 with Redis in Docker (`localhost:6379`). `src/stampede-test.ts` clears the key, fires 50 requests at once, and counts how many reach the database.

| Route | DB hits | Responses | Slowest request |
|---|---|---|---|
| `/naive` (no lock) | **50** | 50 × `db` | 528 ms |
| `/locked` (`SET NX PX` lock) | **1** | 1 × `db`, 49 × `cache` | 553 ms |

Without a lock, all 50 requests miss the cold key before any of them fills it, so all 50 hit the database. With `SET lock:user:1 <token> NX PX 2000`, only one request gets the lock and rebuilds the cache. The other 49 poll every 50 ms and read the cache once it's filled.

Trade-off: the waiting requests take about 550 ms instead of about 1 ms, and the lock expires after 2 s, so a database call longer than that could start a second rebuild.

Each route was run once.
