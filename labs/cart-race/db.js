import pg from 'pg';
export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL ?? 'postgres://cart:cart@localhost:5433/cart',
  max: 50,
});
