import express from 'express';
import { pool } from './db.js';

const app = express();
app.use(express.json());

// PHASE 2 — FIXED: one atomic statement. The UNIQUE (cart_id, product_id)
// constraint makes concurrent inserts collide, ON CONFLICT turns the loser into
// an UPDATE, and "quantity + EXCLUDED.quantity" adds to the current row value
// (row-locked) instead of a value the app read earlier.
app.post('/cart/add', async (req, res) => {
  const { cartId, productId, qty = 1 } = req.body;
  const { rows } = await pool.query(
    `INSERT INTO cart_items (cart_id, product_id, quantity)
     VALUES ($1, $2, $3)
     ON CONFLICT (cart_id, product_id)
     DO UPDATE SET quantity = cart_items.quantity + EXCLUDED.quantity
     RETURNING id, quantity`,
    [cartId, productId, qty],
  );
  res.json(rows[0]);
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
