# redis-ratelimit: fixed window, 5 req / 10 s per IP

Counter per IP in Redis (`rl:<ip>`). `INCR` counts the request and a Lua script sets a 10 s expiry (`PEXPIRE`), in one atomic step. Requests over 5 get `429`.

## Proof: 200s, 429s, then 200 after the window
```
200 200 200 200 200 429 429     (7 fast requests)
TTL rl:::ffff:127.0.0.1 -> 5    (window resets in 5 s)
TTL -> -2                       (key gone, window reset)
200                             (next request allowed)
```

## Crash case: INCR without EXPIRE
A crash between `INCR` and `EXPIRE` leaves a counter with no expiry. Simulated with `redis-cli`:
```
DEL rl:::ffff:127.0.0.1
INCR x6  -> 6
TTL      -> -1   (no expiry: the IP stays blocked)
```
The `-1` stayed the same after waiting, so the IP would be blocked forever.

**Fix:** the Lua script runs `INCR` and checks `PTTL`. If a key has no expiry (`-1`), it sets one with `PEXPIRE`. Each request now repairs a stuck key. In the log, a request on the stuck key left a 10 s TTL (`PTTL` ≈ 9900 ms), and the IP was unblocked after the window.

## Known gap (next phase)
Fixed windows allow bursts at the boundary: 5 requests at 9.9 s and 5 more at 10.1 s all pass. Phase 2 replaces this with a sliding window or token bucket.
