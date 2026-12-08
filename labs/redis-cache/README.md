# redis-cache: cache-aside with TTL (ioredis)
`GET /user` reads `user:1` from Redis first; on a miss it calls a mock 500 ms slow function and stores the result with `EX 10` (10 s TTL).
Latency (measured with `npm run dev` + `curl localhost:3000/user`): MISS ≈ TBD ms, HIT ≈ TBD ms. Expiry: `redis-cli TTL user:1` counts down from 10 and the key is gone after that, so the next request is a MISS again.
