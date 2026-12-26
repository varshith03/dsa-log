-- 200,000 bookings, shaped like plb_bookings. Only the primary key is indexed.
-- Values come from MD5(row number), so every run produces the same data.
DROP TABLE IF EXISTS bookings;

CREATE TABLE bookings (
  id               BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  customer_id      INT UNSIGNED    NOT NULL,
  family_member_id INT UNSIGNED    NOT NULL,  -- 0 = the customer, 1-3 = family
  tracking_id      VARCHAR(32)     NOT NULL,
  status           VARCHAR(20)     NOT NULL,
  created_at       DATETIME        NOT NULL
) ENGINE = InnoDB;

SET SESSION cte_max_recursion_depth = 200000;

INSERT INTO bookings (customer_id, family_member_id, tracking_id, status, created_at)
WITH RECURSIVE seq (n) AS (
  SELECT 1
  UNION ALL
  SELECT n + 1 FROM seq WHERE n < 200000
),
hashed AS (
  SELECT n, MD5(n) AS h FROM seq
)
SELECT
  1 + CONV(SUBSTR(h, 1, 8), 16, 10) MOD 5000,   -- 5,000 customers, ~40 rows each
  CONV(SUBSTR(h, 9, 8), 16, 10) MOD 4,
  CONCAT('TRK', LPAD(n, 10, '0')),
  ELT(1 + CONV(SUBSTR(h, 17, 4), 16, 10) MOD 4, 'BOOKED', 'SAMPLE_COLLECTED', 'REPORT_READY', 'CANCELLED'),
  TIMESTAMP('2026-01-01') + INTERVAL (CONV(SUBSTR(h, 21, 8), 16, 10) MOD 31104000) SECOND
FROM hashed;

ANALYZE TABLE bookings;

SELECT COUNT(*) AS total_rows, COUNT(DISTINCT customer_id) AS customers FROM bookings;
