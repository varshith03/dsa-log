import express from 'express';
import { pool } from './db.js';

const app = express();
app.use(express.json());

// PHASE 1 — BROKEN: read, decide in app code, then write.
// Two requests can both SELECT "no row" and both INSERT (duplicate rows),
// or both read qty=N and both UPDATE to N+1 (lost update).
app.post('/cart/add', async (req, res) => {
  const { cartId, productId, qty = 1 } = req.body;
  const { rows } = await pool.query(
    'SELECT id, quantity FROM cart_items WHERE cart_id = $1 AND product_id = $2',
    [cartId, productId],
  );
  if (rows.length === 0) {
    await pool.query(
      'INSERT INTO cart_items (cart_id, product_id, quantity) VALUES ($1, $2, $3)',
      [cartId, productId, qty],
    );
  } else {
    await pool.query('UPDATE cart_items SET quantity = $1 WHERE id = $2', [
      rows[0].quantity + qty,
      rows[0].id,
    ]);
  }
  res.json({ ok: true });
});

app.get('/cart/:cartId', async (req, res) => {
  const { rows } = await pool.query(
    'SELECT * FROM cart_items WHERE cart_id = $1 ORDER BY id',
    [req.params.cartId],
  );
  res.json(rows);
});

const port = process.env.PORT ?? 3007;
app.listen(port, () => console.log(`cart-race on http://localhost:${port}`));
