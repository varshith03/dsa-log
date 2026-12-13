-- Phase 2 (fixed): the database guarantees one row per cart + product.
DROP TABLE IF EXISTS cart_items;
CREATE TABLE cart_items (
  id         SERIAL PRIMARY KEY,
  cart_id    INT NOT NULL,
  product_id INT NOT NULL,
  quantity   INT NOT NULL CHECK (quantity > 0),
  UNIQUE (cart_id, product_id)
);
