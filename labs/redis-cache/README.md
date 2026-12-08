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
