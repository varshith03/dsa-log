// Resets the table from schema.sql, fires N parallel POST /cart/add for the
// same cart + product, then prints what landed in Postgres.
import { readFileSync } from 'node:fs';
import { pool } from './db.js';

const N = Number(process.env.N ?? 50);
const BASE = process.env.BASE ?? 'http://localhost:3007';

await pool.query(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));

const results = await Promise.allSettled(
  Array.from({ length: N }, () =>
    fetch(`${BASE}/cart/add`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ cartId: 1, productId: 42, qty: 1 }),
    }).then((r) => r.status),
  ),
);
const ok = results.filter((r) => r.status === 'fulfilled' && r.value === 200).length;

const { rows } = await pool.query(
  'SELECT id, cart_id, product_id, quantity FROM cart_items WHERE cart_id = 1 ORDER BY id',
);
const total = rows.reduce((s, r) => s + r.quantity, 0);
console.table(rows);
console.log(`requests: ${N}  ok: ${ok}  rows: ${rows.length}  sum(quantity): ${total}`);
console.log(rows.length === 1 && total === N ? 'PASS: 1 row, qty ' + N : 'FAIL: expected 1 row, qty ' + N);
await pool.end();
