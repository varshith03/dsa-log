# Recall 12-09 (closed-book)

Format: my answer (as written, closed-book) -> grade -> what a complete answer looks like.

## (a) Two users ADD the same cart item at once: what breaks, what fixes it, why upsert?
**My answer:** If nothing is implemented and it is a simple POST that updates the DB, it may cause some errors. How to fix it? A queue is not optimal, I know. Upsert updates the existing record if it finds one for the passed id/identifier.

**Grade: PARTIAL (1/3 parts).** Named the risk, no fix, upsert only half-right.

**Complete answer:**
- Breaks: classic check-then-insert race. Both requests SELECT and see no row, then both INSERT. Result is duplicate cart rows, or a lost update (both read qty=1, both write qty=2, so the final qty is 2 instead of 3).
- Fix: let the database make it atomic. Put a UNIQUE constraint on (user_id, item_id) and write one statement: `INSERT ... ON CONFLICT (user_id, item_id) DO UPDATE SET qty = cart.qty + EXCLUDED.qty`.
- Why upsert: insert-if-missing and update-if-present happen in a single atomic step, the constraint guarantees one row, and the increment is computed inside the DB, not in app code (no read-modify-write). No queue needed.

## (b) GATEWAY_SECRET leaks: what can an attacker do?
**My answer:** They can change DB data by calling APIs with a token. With the secret they can generate tokens for any user?

**Grade: MOSTLY RIGHT (2/3).** Right instinct (forge identity, call APIs), stated as a question.

**Complete answer:**
- Attacker can forge valid gateway tokens/headers for ANY user, so full impersonation: read and modify any user's data, bookings and carts, skip auth and per-user checks.
- Can call backend APIs directly as the trusted gateway, so rate limits and access rules at the gateway are bypassed.
- Fix: rotate the secret now, invalidate issued tokens, audit logs for misuse, keep secrets in a secret manager (never in the repo), keep rotation possible without downtime.

## (c) Two Sum: why check the map before inserting? Map vs 26-slot array?
**My answer:** Two Sum checks the map to get the second value that is the exact match for the target. A map is better when unicode characters come, it keeps unique keys. Where do we need to increase the size from 26 to more for slots, or increase the size?

**Grade: PARTIAL.** Did not answer the "before inserting" part. Map-vs-array answer is right in spirit.

**Complete answer:**
- Check first, insert after: the current element must not pair with itself. nums=[3], target=6: inserting first would find 3 in the map and wrongly return the same index twice. Checking first only matches earlier elements.
- It also handles duplicates: [3,3], target 6. First 3: not found, insert. Second 3: complement 3 is found, answer is correct.
- 26-slot array only works for a fixed tiny alphabet (a-z). Two Sum keys are arbitrary ints (negative, huge), and unicode has 1M+ code points, so a plain array would be sparse or impossible. A Map handles any key and uses memory proportional to what is stored.
- When an array is right: small known key range (lowercase letters, ASCII 128/256). O(1) with less overhead and better cache locality than a Map.

## (d) Top K: why is bucket sort O(n) vs sort O(n log n)?
**My answer:** Bucket creates an array of size items or frequency or some known factor, fills them, and iterates linearly. Normal ones are comparison-based and take more time. Data types, array size, initial organization and input pattern help decide which to use.

**Grade: GOOD (3/4).** Core idea right. Missing the key reason.

**Complete answer:**
- Frequency can never exceed n, so use index = frequency with n+1 buckets. Filling is O(n), scanning buckets from high to low is O(n). No comparisons at all.
- Comparison sorts have an O(n log n) lower bound. Bucket/counting sort beats it by using the key as an array index (works because the key range is bounded by n).
- Middle option: a min-heap of size k is O(n log k), good when k is small.

## (e) Redis lab: 100 requests hit the instant the key expires. What happens?
**My answer:** I read about Redis lock: one request is forwarded and the others are made to wait.

**Grade: PARTIAL (1/3).** Described one fix from reading, did not describe what happens, did not name it. "I read" means this is not from my own lab yet.

**Complete answer:**
- What happens: the key is gone, so all 100 requests MISS at the same moment and all 100 go to the DB. In my lab a miss costs ~505 ms against ~1.4 ms for a hit, so the DB takes a 100x spike and can slow or fall over.
- Name: **cache stampede** (also thundering herd / dogpile).
- Fixes (one is enough, in practice combine them):
  - Lock / single-flight: first request takes a lock (`SET lock:key NX PX ...`), recomputes and refills the cache, others wait or retry the cache.
  - TTL jitter: add a random offset to TTLs so hot keys do not expire together.
  - Stale-while-revalidate / early refresh: serve the slightly stale value while one worker refreshes.

## Score and next steps
- Roughly 40% by points. Strongest: (d). Weakest: (a) fix and (e) naming/lab link.
- Re-quiz: (a) booking cart race, (b) GATEWAY_SECRET, upsert on 12-13 and 12-27 (3rd miss streak is over only if (a) is answered with the unique constraint + ON CONFLICT, unprompted).
- To own (e): in labs/redis-cache, fire 100 parallel requests right after expiry, count DB hits, then add a lock and count again.
