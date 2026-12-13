# redis-ratelimit: 5 req / 10 s per IP

Each IP gets a Redis key (`rl:<ip>`). Phase 1 used a fixed window, phase 3 a sliding window log. The test script `src/burst.ts` sends requests at fixed times (0 s, 8.5 s, 10.2 s) to expose the difference.

## Phase 1: fixed window, atomic INCR + expiry

A Lua script runs `INCR` and sets a 10 s expiry (`PEXPIRE`) in one atomic step. Request 6 onward gets `429`.

```
200 200 200 200 200 429 429     (7 requests in a row)
TTL rl:::ffff:127.0.0.1 -> 5    (window resets in 5 s)
```

**Crash case:** two separate commands (`INCR` then `EXPIRE`) can leave a counter with no expiry if the process dies between them. That IP would be blocked forever. Simulated with `redis-cli`:

```
DEL rl:::ffff:127.0.0.1
INCR x6        -> counter 6
TTL            -> -1   (no expiry)
```

The fix sets the expiry in the same atomic step as `INCR`, and checks `PTTL` to repair keys left by older code.

## Phase 2: the boundary burst (fixed window)

```
0.02s  req 1 (starts window 1)   200
8.53s  req 2..5                  200
8.53s  req 6                     429
11.53s req 7..11                 200
```

Five requests passed at 8.5 s and five more at 11.5 s, about 3 seconds apart. Together that's 10 requests within a 10-second span, twice the limit. The fixed window resets at 10 s, so the two batches fall in different windows and each one looks allowed.

## Phase 3: sliding window log

Each allowed request is stored in a sorted set, scored by its timestamp. Each new request counts the entries from the last 10 seconds.

```
0.01s  req 1 (starts window 1)   200
8.53s  req 2..5                  200
8.53s  req 6                     429
11.53s req 7                     200
11.53s req 8..11                 429
```

Request 7 passes because only 4 entries from the last 10 seconds remain, and the entry at 0 s has expired. Requests 8 to 11 are blocked. No 10-second span allows more than 5.

**Test-run caveat:** the sliding window keeps state between runs. Running `burst.ts` twice in a row without `DEL rl:::ffff:127.0.0.1` in between counts the previous run's requests. The second run then starts with 429 on request 1. Clear the key before each run.
