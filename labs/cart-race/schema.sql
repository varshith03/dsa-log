-- Phase 1 (broken): nothing stops two rows for the same cart + product.
DROP TABLE IF EXISTS cart_items;
CREATE TABLE cart_items (
  id         SERIAL PRIMARY KEY,
  cart_id    INT NOT NULL,
  product_id INT NOT NULL,
  quantity   INT NOT NULL
);
