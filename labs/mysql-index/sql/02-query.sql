-- Booking status: the latest 10 bookings for one family member of one customer.
EXPLAIN ANALYZE
SELECT tracking_id, status, created_at
FROM bookings
WHERE customer_id = 42
  AND family_member_id = 1
ORDER BY created_at DESC
LIMIT 10;
