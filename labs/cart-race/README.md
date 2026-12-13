# cart-race — break a cart, then fix it

`POST /cart/add` written as **SELECT, then INSERT or UPDATE** in app code.
Fire 50 parallel adds of the same item and watch it fall apart.

## Run

```bash
docker compose up -d     # Postgres 16 on localhost:5433
npm install
npm start                # API on http://localhost:3007
npm run race             # in another terminal: resets table, fires 50 parallel adds, prints rows
```

## Phase 1 — broken (SELECT → INSERT/UPDATE)

```js
SELECT id, quantity FROM cart_items WHERE cart_id=$1 AND product_id=$2
-- app decides:
INSERT INTO cart_items (...) VALUES (..., 1)          -- if no row
UPDATE cart_items SET quantity = <read value + 1> ... -- if row exists
```

Two problems, both visible in one run:
- **Duplicate rows**: many requests SELECT "no row" at the same moment and all INSERT. Nothing in the schema stops it.
- **Lost updates**: requests read the same `quantity` and all write back `read + 1`.

Result of `npm run race` (50 requests, all returned 200):

| id | cart_id | product_id | quantity |
|----|---------|------------|----------|
| 1  | 1 | 42 | 2 |
| 2  | 1 | 42 | 2 |
| 3  | 1 | 42 | 2 |
| 4  | 1 | 42 | 2 |
| 5–11 | 1 | 42 | 1 (each) |

**Before: 11 rows, sum(quantity) = 15** (expected 1 row, qty 50). 35 adds lost, every request answered "ok".

## Phase 2 — fixed in SQL (UNIQUE + atomic upsert)

```sql
-- schema.sql
UNIQUE (cart_id, product_id)

-- server.js: one statement, no SELECT first
INSERT INTO cart_items (cart_id, product_id, quantity)
VALUES ($1, $2, $3)
ON CONFLICT (cart_id, product_id)
DO UPDATE SET quantity = cart_items.quantity + EXCLUDED.quantity
RETURNING id, quantity;
```

Why it works:
- `UNIQUE` means only one INSERT can win. Postgres sends every other one to `ON CONFLICT`.
- `quantity = cart_items.quantity + EXCLUDED.quantity` adds to the row's **current** value under a row lock, not to a value the app read earlier. That ends the lost updates.
- The app no longer decides anything, so there's no gap between read and write.

Result of `npm run race` after the fix (run 3 times, same result each time):

| id | cart_id | product_id | quantity |
|----|---------|------------|----------|
| 1  | 1 | 42 | 50 |

(`id` changes from run to run because conflicting INSERTs still use up sequence values. That's expected and harmless.)

## Before / after

| | rows | quantity |
|---|---|---|
| Phase 1 (broken) | 11 | 15 (sum) |
| Phase 2 (fixed)  | **1** | **50** |

**Final: 1 row, qty 50.**
