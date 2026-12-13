# redis-ratelimit: fixed window, 5 req / 10 s per IP

Phase 1. Each IP gets a Redis counter (`rl:<ip>`). A Lua script runs `INCR` and sets a 10 s expiry (`PEXPIRE`) in one atomic step. Request 6 onward gets `429`.

## Proof: 200s, then 429s

```
200 200 200 200 200 429 429     (7 requests in a row)
TTL rl:::ffff:127.0.0.1 -> 5    (window resets in 5 s)
```

## Crash case: INCR without EXPIRE

Two separate commands can leave a counter with no expiry if the process dies between them. That IP would be blocked forever. Simulated with `redis-cli`:

```
DEL rl:::ffff:127.0.0.1
INCR x6        -> counter 6
TTL            -> -1   (no expiry)
```

## Fix

The Lua script sets the expiry in the same atomic step as `INCR`. It also checks `PTTL` and sets an expiry on any key that has none, which repairs keys left by older code.

## Known gap (phase 2)

A fixed window allows bursts across its boundary: 5 requests at 8.5 s and 5 more at 10.2 s all pass, 10 requests in about 1.7 s.
